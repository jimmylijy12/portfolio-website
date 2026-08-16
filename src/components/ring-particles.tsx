"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import PoissonDiskSampling from "poisson-disk-sampling";
import { SNOISE_GLSL } from "@/lib/simplex-noise-glsl";
import { ValueNoise1D } from "@/lib/value-noise-1d";
import { THEME_CHANGE_EVENT, type Theme } from "@/lib/theme";

/**
 * Faithful port of the real antigravity.google hero effect: a WebGL GPGPU
 * particle field (Three.js), ported from its production bundle
 * (MainParticlesComponent, fetched and read directly from
 * https://antigravity.google/_astro/MainParticlesComponent.*.js).
 *
 * Not CSS, not a repel-from-cursor system: particle *rest* positions are
 * Poisson-disk sampled once (organic, non-grid distribution) and never
 * move. What animates is a "ring" position (idle noise-driven wander,
 * blended toward the cursor when hovering) that sweeps across that fixed
 * field each frame, driving each particle's own visibility/scale/small
 * warp based on its own distance to the ring band. That's what reads as
 * "individual particles reacting" rather than the whole field translating.
 */

// Three-stop gradient particles cycle through over time (driven by animated
// simplex noise in the fragment shader — see uColor1/2/3 usage). Kept on the
// site's indigo/violet family rather than the real site's literal brand
// colors so it stays coherent with the rest of the page. Light theme uses
// deeper, more saturated stops for contrast against a bright background —
// mirrors how the real site itself swaps its whole palette by theme.
const THEME_COLORS: Record<Theme, { color1: string; color2: string; color3: string; scheme: number }> = {
  dark: { color1: "#7c86ff", color2: "#b06bff", color3: "#ff6bd6", scheme: 0 },
  // Wider hue swing (blue -> magenta -> amber) and more varied lightness than
  // the dark palette — the dark stops are all bright jewel tones that pop
  // against black regardless of hue, but against a white background that
  // same "similar lightness, different hue" combo reads as barely-changing.
  light: { color1: "#2f5fdb", color2: "#c026d3", color3: "#ea580c", scheme: 1 },
};

const RING_WIDTH = 0.09;
const RING_WIDTH_2 = 0.035;
const RING_DISPLACEMENT = 0.15;
const RING_RADIUS_BASE = 0.11;
const RING_RADIUS_WOBBLE_1 = 0.018;
const RING_RADIUS_WOBBLE_2 = 0.012;
const DENSITY = 280; // controls Poisson-disk spacing — higher = tighter packing
const PARTICLES_SCALE = 0.75;
const TEX_SIZE = 256; // 256*256 = 65536 particle capacity

function mapRange(x: number, a: number, b: number, c: number, d: number) {
  return ((x - a) * (d - c)) / (b - a) + c;
}

function hasFloatRenderTargetSupport(gl: WebGL2RenderingContext | WebGLRenderingContext) {
  const isWebGL2 = "TEXTURE_BINDING_3D" in gl;
  if (isWebGL2) return !!gl.getExtension("EXT_color_buffer_float");
  return !!gl.getExtension("OES_texture_float") && !!gl.getExtension("WEBGL_color_buffer_float");
}

export function RingParticles() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const initialTheme: Theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

    const canvas = document.createElement("canvas");
    container.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
        precision: "highp",
      });
    } catch {
      container.removeChild(canvas);
      return;
    }

    const gl = renderer.getContext();
    if (!hasFloatRenderTargetSupport(gl)) {
      renderer.dispose();
      container.removeChild(canvas);
      return;
    }

    let width = container.offsetWidth;
    let height = container.offsetHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width;
    canvas.height = height;
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(pixelRatio);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.z = 3.1;

    // --- Poisson-disk sampled particle rest positions ---
    const minDistance = mapRange(DENSITY, 0, 300, 10, 2);
    const maxDistance = mapRange(DENSITY, 0, 300, 11, 3);
    const pds = new PoissonDiskSampling({
      shape: [500, 500],
      minDistance,
      maxDistance,
      tries: 20,
    });
    const rawPoints = pds.fill() as number[][];
    const pointsData: number[] = [];
    for (const [px, py] of rawPoints) pointsData.push(px - 250, py - 250);
    const count = pointsData.length / 2;

    const posArray = new Float32Array(TEX_SIZE * TEX_SIZE * 4);
    for (let i = 0; i < count; i++) {
      const o = i * 4;
      posArray[o + 0] = pointsData[i * 2 + 0] * (1 / 250);
      posArray[o + 1] = pointsData[i * 2 + 1] * (1 / 250);
      posArray[o + 2] = 0;
      posArray[o + 3] = 0;
    }
    const posTex = new THREE.DataTexture(posArray, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat, THREE.FloatType);
    posTex.needsUpdate = true;

    function createRenderTarget() {
      return new THREE.WebGLRenderTarget(TEX_SIZE, TEX_SIZE, {
        wrapS: THREE.ClampToEdgeWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        type: THREE.FloatType,
        depthBuffer: false,
        stencilBuffer: false,
      });
    }
    let rt1 = createRenderTarget();
    let rt2 = createRenderTarget();
    renderer.setRenderTarget(rt1);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.setRenderTarget(rt2);
    renderer.clear();
    renderer.setRenderTarget(null);
    let everRendered = false;

    const idleNoise = new ValueNoise1D(7);
    const simScene = new THREE.Scene();
    const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const ringPos = new THREE.Vector2(0, 0);
    const cursorPos = new THREE.Vector2(0, 0);

    const simMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPosition: { value: posTex },
        uPosRefs: { value: posTex },
        uRingPos: { value: new THREE.Vector2(0, 0) },
        uRingRadius: { value: 0.2 },
        uDeltaTime: { value: 0 },
        uRingWidth: { value: RING_WIDTH },
        uRingWidth2: { value: RING_WIDTH_2 },
        uRingDisplacement: { value: RING_DISPLACEMENT },
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        void main() {
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uPosition;
        uniform sampler2D uPosRefs;
        uniform vec2 uRingPos;
        uniform float uTime;
        uniform float uDeltaTime;
        uniform float uRingRadius;
        uniform float uRingWidth;
        uniform float uRingWidth2;
        uniform float uRingDisplacement;

        ${SNOISE_GLSL}

        void main() {
          vec2 simTexCoords = gl_FragCoord.xy / vec2(${TEX_SIZE.toFixed(1)}, ${TEX_SIZE.toFixed(1)});
          vec4 pFrame = texture2D(uPosition, simTexCoords);

          float scale = pFrame.z;
          float velocity = pFrame.w;
          vec2 refPos = texture2D(uPosRefs, simTexCoords).xy;

          float time = uTime * .5;
          vec2 curentPos = refPos;

          vec2 pos = pFrame.xy;
          pos *= .8;

          float dist = distance(curentPos.xy, uRingPos);
          float noise0 = snoise(vec3(curentPos.xy * .2 + vec2(18.4924, 72.9744), time * 0.5));
          float dist1 = distance(curentPos.xy + (noise0 * .005), uRingPos);

          float t = smoothstep(uRingRadius - (uRingWidth * 2.), uRingRadius, dist) - smoothstep(uRingRadius, uRingRadius + uRingWidth, dist1);
          float t2 = smoothstep(uRingRadius - (uRingWidth2 * 2.), uRingRadius, dist) - smoothstep(uRingRadius, uRingRadius + uRingWidth2, dist1);
          float t3 = smoothstep(uRingRadius + uRingWidth2, uRingRadius, dist);

          t = pow(t, 2.);
          t2 = pow(t2, 3.);

          t += t2 * 3.;
          t += t3 * .4;
          t += snoise(vec3(curentPos.xy * 30. + vec2(11.4924, 12.9744), time * 0.5)) * t3 * .5;

          float nS = snoise(vec3(curentPos.xy * 2. + vec2(18.4924, 72.9744), time * 0.5));
          t += pow((nS + 1.5) * .5, 2.) * .6;

          float noise1 = snoise(vec3(curentPos.xy * 4. + vec2(88.494, 32.4397), time * 0.35));
          float noise2 = snoise(vec3(curentPos.xy * 4. + vec2(50.904, 120.947), time * 0.35));

          float noise3 = snoise(vec3(curentPos.xy * 20. + vec2(18.4924, 72.9744), time * .5));
          float noise4 = snoise(vec3(curentPos.xy * 20. + vec2(50.904, 120.947), time * .5));

          vec2 disp = vec2(noise1, noise2) * .03;
          disp += vec2(noise3, noise4) * .005;

          disp.x += sin((refPos.x * 20.) + (time * 4.)) * .02 * clamp(dist, 0., 1.);
          disp.y += cos((refPos.y * 20.) + (time * 3.)) * .02 * clamp(dist, 0., 1.);

          pos -= (uRingPos - (curentPos + disp)) * pow(t2, .75) * uRingDisplacement;

          float scaleDiff = t - scale;
          scaleDiff *= .2;
          scale += scaleDiff;

          vec2 finalPos = curentPos + disp + (pos * .25);

          velocity *= .5;
          velocity += scale * .25;

          gl_FragColor = vec4(finalPos, scale, velocity);
        }
      `,
    });
    simScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), simMaterial));

    // --- Render geometry: one point per particle, uv indexes into the position texture ---
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const tx = i % TEX_SIZE;
      const ty = Math.floor(i / TEX_SIZE);
      uvs[i * 2] = tx / TEX_SIZE;
      uvs[i * 2 + 1] = ty / TEX_SIZE;
    }
    for (let i = 0; i < count; i++) {
      seeds[i * 4] = Math.random();
      seeds[i * 4 + 1] = Math.random();
      seeds[i * 4 + 2] = Math.random();
      seeds[i * 4 + 3] = Math.random();
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geometry.setAttribute("seeds", new THREE.BufferAttribute(seeds, 4));

    let particleScale = (width / pixelRatio / 2000) * PARTICLES_SCALE;

    const renderMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPosition: { value: posTex },
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(THEME_COLORS[initialTheme].color1) },
        uColor2: { value: new THREE.Color(THEME_COLORS[initialTheme].color2) },
        uColor3: { value: new THREE.Color(THEME_COLORS[initialTheme].color3) },
        uAlpha: { value: 1 },
        uRingPos: { value: new THREE.Vector2(0, 0) },
        uRez: { value: new THREE.Vector2(width, height) },
        uParticleScale: { value: particleScale },
        uPixelRatio: { value: pixelRatio },
        uColorScheme: { value: THEME_COLORS[initialTheme].scheme },
      },
      vertexShader: /* glsl */ `
        precision highp float;
        attribute vec4 seeds;
        uniform sampler2D uPosition;
        uniform float uTime;
        uniform float uParticleScale;
        uniform float uPixelRatio;
        uniform int uColorScheme;

        varying vec4 vSeeds;
        varying float vVelocity;
        varying vec2 vLocalPos;
        varying vec2 vScreenPos;
        varying float vScale;

        void main() {
          vec4 pos = texture2D(uPosition, uv);
          vSeeds = seeds;
          vVelocity = pos.w;
          vScale = pos.z;
          vLocalPos = pos.xy;
          vec4 viewSpace = modelViewMatrix * vec4(vec3(pos.xy, 0.), 1.0);
          gl_Position = projectionMatrix * viewSpace;
          vScreenPos = gl_Position.xy;
          gl_PointSize = ((vScale * 7.) * (uPixelRatio * 0.5) * uParticleScale);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec4 vSeeds;
        varying vec2 vScreenPos;
        varying vec2 vLocalPos;
        varying float vScale;
        varying float vVelocity;

        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        uniform vec2 uRingPos;
        uniform vec2 uRez;
        uniform float uAlpha;
        uniform float uTime;
        uniform int uColorScheme;

        ${SNOISE_GLSL}

        float sdRoundBox(in vec2 p, in vec2 b, in vec4 r) {
          r.xy = (p.x > 0.0) ? r.xy : r.zw;
          r.x = (p.y > 0.0) ? r.x : r.y;
          vec2 q = abs(p) - b + r.x;
          return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
        }

        vec2 rotate(vec2 v, float a) {
          float s = sin(a);
          float c = cos(a);
          mat2 m = mat2(c, s, -s, c);
          return m * v;
        }

        void main() {
          float uBorderSize = 0.2;
          float ratio = uRez.x / uRez.y;

          float noiseAngle = snoise(vec3(vLocalPos * 10. + vec2(18.4924, 72.9744), uTime * .85));
          float noiseColor = snoise(vec3(vLocalPos * 2. + vec2(74.664, 91.556), uTime * .5));
          noiseColor = (noiseColor + 1.) * .5;

          float angle = atan(vLocalPos.y - uRingPos.y, vLocalPos.x - uRingPos.x);

          vec2 uv = gl_PointCoord.xy;
          uv -= vec2(0.5);
          uv.y *= -1.;
          uv = rotate(uv, -angle + (noiseAngle * .5));

          vec2 tuv = vScreenPos;
          tuv = rotate(tuv, uTime * 1.);
          tuv.y *= 1. / ratio;
          tuv += .5;

          float h = 0.8;
          float progress = smoothstep(0., .75, pow(noiseColor, 2.));
          vec3 col = mix(mix(uColor1, uColor2, progress / h), mix(uColor2, uColor3, (progress - h) / (1.0 - h)), step(h, progress));
          vec3 color = col;

          float dist = sqrt(dot(uv, uv));
          float dr = .5;
          float t = smoothstep(dr + (uBorderSize + .0001), dr - uBorderSize, dist);
          t = clamp(t, 0., 1.);

          float rounded = sdRoundBox(uv, vec2(0.5, 0.2), vec4(.25));
          rounded = smoothstep(.1, 0., rounded);

          float a = uAlpha * rounded * smoothstep(0.1, 0.2, vScale);
          if (a < 0.01) discard;

          color = clamp(color, 0., 1.);
          color = mix(color, color * clamp(vVelocity, 0., 1.), float(uColorScheme));

          gl_FragColor = vec4(color, clamp(a, 0., 1.));
        }
      `,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    const mesh = new THREE.Points(geometry, renderMaterial);
    mesh.position.set(0, 0, 0);
    mesh.scale.set(5, 5, 5);
    scene.add(mesh);

    // --- Cursor -> world-space raycasting ---
    const raycastPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(12.5, 12.5),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    scene.add(raycastPlane);
    const raycaster = new THREE.Raycaster();
    const mouseNdc = new THREE.Vector2(0, 0);
    const intersectionPoint = new THREE.Vector3();
    let isIntersecting = false;
    let mouseIsOver = false;
    let skipFrame = false;

    function onPointerMove(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mouseNdc.x = (x / rect.width) * 2 - 1;
      mouseNdc.y = -((y / rect.height) * 2 - 1);
      mouseIsOver = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
    }
    function onPointerLeave() {
      mouseIsOver = false;
    }
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerleave", onPointerLeave);

    function onThemeChange(e: Event) {
      const theme = (e as CustomEvent<Theme>).detail;
      const palette = THEME_COLORS[theme];
      (renderMaterial.uniforms.uColor1.value as THREE.Color).set(palette.color1);
      (renderMaterial.uniforms.uColor2.value as THREE.Color).set(palette.color2);
      (renderMaterial.uniforms.uColor3.value as THREE.Color).set(palette.color3);
      renderMaterial.uniforms.uColorScheme.value = palette.scheme;
    }
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);

    const startTime = performance.now();
    let particlesLastTime = 0;

    function updateParticles(sceneTime: number) {
      const dt = sceneTime - particlesLastTime;
      particlesLastTime = sceneTime;

      const nT = (idleNoise.getVal(sceneTime * 0.66 + 94.234) - 0.5) * 2;
      const nN = (idleNoise.getVal(sceneTime * 0.75 + 21.028) - 0.5) * 2;

      if (isIntersecting) {
        cursorPos.set(intersectionPoint.x * 0.175 + nT * 0.1, intersectionPoint.y * 0.175 + nN * 0.1);
        ringPos.set(ringPos.x + (cursorPos.x - ringPos.x) * 0.02, ringPos.y + (cursorPos.y - ringPos.y) * 0.02);
      } else {
        cursorPos.set(nT * 0.2, nN * 0.1);
        ringPos.set(ringPos.x + (cursorPos.x - ringPos.x) * 0.01, ringPos.y + (cursorPos.y - ringPos.y) * 0.01);
      }

      particleScale = (width / pixelRatio / 2000) * PARTICLES_SCALE;

      simMaterial.uniforms.uPosition.value = everRendered ? rt1.texture : posTex;
      simMaterial.uniforms.uTime.value = sceneTime;
      simMaterial.uniforms.uDeltaTime.value = dt;
      simMaterial.uniforms.uRingRadius.value =
        RING_RADIUS_BASE + Math.sin(sceneTime * 1) * RING_RADIUS_WOBBLE_1 + Math.cos(sceneTime * 3) * RING_RADIUS_WOBBLE_2;
      simMaterial.uniforms.uRingPos.value = ringPos;
      simMaterial.uniforms.uRingWidth.value = RING_WIDTH;
      simMaterial.uniforms.uRingWidth2.value = RING_WIDTH_2;
      simMaterial.uniforms.uRingDisplacement.value = RING_DISPLACEMENT;

      renderer.setRenderTarget(rt2);
      renderer.render(simScene, simCamera);
      renderer.setRenderTarget(null);

      renderMaterial.uniforms.uPosition.value = everRendered ? rt2.texture : posTex;
      renderMaterial.uniforms.uTime.value = sceneTime;
      renderMaterial.uniforms.uRingPos.value = ringPos;
      renderMaterial.uniforms.uParticleScale.value = particleScale;
    }

    function frame() {
      const now = (performance.now() - startTime) / 1000;

      updateParticles(now);

      skipFrame = !skipFrame;
      if (!skipFrame) {
        raycaster.setFromCamera(mouseNdc, camera);
        const hits = raycaster.intersectObject(raycastPlane);
        if (hits.length > 0 && mouseIsOver) {
          intersectionPoint.copy(hits[0].point);
          isIntersecting = true;
        } else {
          isIntersecting = false;
        }
      }

      renderer.setRenderTarget(null);
      renderer.autoClear = false;
      renderer.clear();
      renderer.render(scene, camera);

      const tmp = rt1;
      rt1 = rt2;
      rt2 = tmp;
      everRendered = true;
    }

    let raf = 0;
    let visible = true;
    function loop() {
      raf = requestAnimationFrame(loop);
      if (visible) frame();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    observer.observe(container);

    function resize() {
      width = container!.offsetWidth;
      height = container!.offsetHeight;
      canvas.width = width;
      canvas.height = height;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderMaterial.uniforms.uRez.value = new THREE.Vector2(width, height);
      renderMaterial.uniforms.uPixelRatio.value = pixelRatio;
    }
    window.addEventListener("resize", resize);

    loop();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
      geometry.dispose();
      renderMaterial.dispose();
      simMaterial.dispose();
      posTex.dispose();
      rt1.dispose();
      rt2.dispose();
      raycastPlane.geometry.dispose();
      (raycastPlane.material as THREE.Material).dispose();
      renderer.dispose();
      if (canvas.parentElement) canvas.parentElement.removeChild(canvas);
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}

"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import PoissonDiskSampling from "poisson-disk-sampling";
import gsap from "gsap";
import { getAudioEnergy } from "@/lib/audio";
import { SNOISE_GLSL } from "@/lib/simplex-noise-glsl";
import { useIsPreview, useIsPreviewActive } from "@/lib/preview-context";
import { THEME_CHANGE_EVENT, type Theme } from "@/lib/theme";

/**
 * Faithful port of antigravity.google's real "MorphingParticlesComponent" —
 * fetched and read directly from its production bundle
 * (https://antigravity.google/_astro/MorphingParticlesComponent.*.js), the
 * same WebGL GPGPU technique as the hero's ring-particles.tsx, not a canvas
 * 2D approximation. Their real mechanics (all confirmed by reading the
 * actual GLSL, not guessed):
 *
 *  - Two Poisson-disk point sets in a shared coordinate space: `pointsBase`
 *    (rest positions, fixed density) and a second, IMAGE-DENSITY-WEIGHTED
 *    Poisson set biased to cluster where the target shape's pixels are
 *    (their `distanceFunction` uses the icon texture's pixel value cubed).
 *    Ours substitutes our own hand-drawn "{ }" canvas rasterization for
 *    their icon PNG (can't ship their asset — see feedback_asset_vs_technique).
 *  - Nearest-neighbor assignment from every rest point to a target point,
 *    with a random 75%-skip during the search (`if (Math.random() < .75)
 *    continue`) for organic imperfection, and a shape-eligibility filter.
 *  - Critically: EVERY rest point gets *some* assigned target — "some
 *    particles never join" isn't an assignment-time cutoff (which is what
 *    earlier rounds built), it's a **movement gate** in the sim shader:
 *    `distStrength = smoothstep(distRadius, 0., dist)` — a particle only
 *    moves toward its target if it's already within `distRadius` (0.15
 *    normalized) of it. Particles assigned a too-far target simply never
 *    move, permanently, regardless of hover duration.
 *  - Hover transitions are FAST: `hoverProgress` tweens 0->1 (or back) over
 *    just 0.5s, `power3.out` — not a multi-second buildup.
 *  - There is no ambient/idle auto-attach at all. The idle "alive" look
 *    comes from a per-particle LIFECYCLE the sim shader runs unconditionally
 *    (`lifeEnd` 2-4s, `lifeTime = mod(seed*100+time, lifeEnd)`): each
 *    particle periodically resets to its rest position at scale 0, fades in,
 *    then fades back out — a constant twinkle, independent of hover. When
 *    not hovering, `targetPos == refPos` exactly, so particles just sit at
 *    rest and twinkle; hovering blends `targetPos` toward the shape and lets
 *    the movement gate pull in whichever particles are close enough.
 *  - Particles render as plain circles (their fragment shader computes an
 *    `sdRoundBox` value but never actually uses it in the alpha output —
 *    only a circular `smoothstep` mask is used), colored by a 3-stop
 *    gradient driven by `vVelocity` (how close-and-attached a particle
 *    currently is), not by spatial/temporal noise.
 */

const DENSITY = 50;
const TEX_SIZE = 256; // 256*256 = 65536 particle capacity

// Shared coordinate space for both point sets — wider than their literal
// 500x500 (not a square) so the rest-position scatter spreads across the
// whole footer rather than a small centered block; the shape itself still
// sits centered within it. HALF_W is the single shared normalization
// divisor for both axes (keeps true aspect ratio, matching how their code
// divides both x and y by the same 250 for their square space).
const BRACE_REF_W = 900;
const BRACE_REF_H = 520;
const HALF_W = BRACE_REF_W / 2;

function mapRange(x: number, a: number, b: number, c: number, d: number) {
  return ((x - a) * (d - c)) / (b - a) + c;
}

function hasFloatRenderTargetSupport(gl: WebGL2RenderingContext | WebGLRenderingContext) {
  const isWebGL2 = "TEXTURE_BINDING_3D" in gl;
  if (isWebGL2) return !!gl.getExtension("EXT_color_buffer_float");
  return !!gl.getExtension("OES_texture_float") && !!gl.getExtension("WEBGL_color_buffer_float");
}

// Their real per-instance palettes: dark theme gets a hardcoded blue/lime/red
// set, light theme uses the exact gray/red/blue attributes seen on the live
// "For developers" section's devtools markup (data-color1/2/3).
const THEME_COLORS: Record<Theme, { color1: string; color2: string; color3: string; scheme: number }> = {
  dark: { color1: "#318bf7", color2: "#bada4c", color3: "#e35058", scheme: 0 },
  light: { color1: "#676A72", color2: "#FF4641", color3: "#346BF1", scheme: 1 },
};

/** Traces one curly brace: tight end-hooks tapering into a sharp tip at the
 * vertical midpoint (see about.tsx-era research — bold icon-style bracket,
 * not a font glyph). */
function traceBrace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  yTop: number,
  yBottom: number,
  tip: number,
  hookFraction: number
) {
  const midY = (yTop + yBottom) / 2;
  const half = midY - yTop;
  const hookLen = half * hookFraction;
  const hookOffset = tip * 0.32;

  const topHookEndY = yTop + hookLen;
  ctx.moveTo(cx, yTop);
  ctx.quadraticCurveTo(cx - hookOffset, yTop, cx - hookOffset, topHookEndY);
  ctx.quadraticCurveTo(cx - hookOffset, midY - half * 0.08, cx - tip, midY);

  const botHookEndY = yBottom - hookLen;
  ctx.moveTo(cx, yBottom);
  ctx.quadraticCurveTo(cx - hookOffset, yBottom, cx - hookOffset, botHookEndY);
  ctx.quadraticCurveTo(cx - hookOffset, midY + half * 0.08, cx - tip, midY);
}

/** Rasterizes "{ }" onto a fieldW x fieldH canvas centered horizontally and at
 * `centerYRatio * fieldH` vertically using fixed reference brace dimensions
 * (BRACE_REF_W x BRACE_REF_H) so widening or extending the particle field adds
 * more ambient particles without stretching or misaligning the central braces. */
function rasterizeBraces(fieldW: number, fieldH: number, centerYRatio = 0.5): ImageData {
  const canvas = document.createElement("canvas");
  canvas.width = fieldW;
  canvas.height = fieldH;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, fieldW, fieldH);

  const braceHeight = BRACE_REF_H * 0.58;
  const centerY = fieldH * centerYRatio;
  const yTop = centerY - braceHeight / 2;
  const yBottom = centerY + braceHeight / 2;
  const gap = BRACE_REF_W * 0.42;
  const tip = BRACE_REF_H * 0.11;
  const hookFraction = 0.22;

  ctx.strokeStyle = "#fff";
  ctx.lineWidth = BRACE_REF_H * 0.048;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  traceBrace(ctx, fieldW / 2 - gap / 2, yTop, yBottom, tip, hookFraction);
  ctx.stroke();

  ctx.save();
  ctx.translate(fieldW, 0);
  ctx.scale(-1, 1);
  ctx.beginPath();
  traceBrace(ctx, fieldW / 2 - gap / 2, yTop, yBottom, tip, hookFraction);
  ctx.stroke();
  ctx.restore();

  return ctx.getImageData(0, 0, fieldW, fieldH);
}

export function ContactParticles({
  containerRef,
  stageRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
  stageRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const isPreview = useIsPreview();
  const isPreviewActive = useIsPreviewActive();
  const isPreviewActiveRef = useRef(isPreviewActive);
  isPreviewActiveRef.current = isPreviewActive;

  useEffect(() => {
    const mountEl = canvasContainerRef.current;
    const container = containerRef.current;
    if (!mountEl || !container) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const initialTheme: Theme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

    const canvas = document.createElement("canvas");
    // Explicit CSS sizing so the canvas always visually fills its container
    // regardless of its internal drawing-buffer resolution — without this,
    // if the footer's actual size ever differs from what was measured at
    // mount (e.g. a late font-load reflow changing its height), the canvas
    // just sits at its own intrinsic (attribute) size instead of stretching,
    // which reads as "only seeing part of the scene, misaligned."
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    mountEl.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isPreview,
        alpha: true,
        powerPreference: "high-performance",
        stencil: false,
        precision: "highp",
      });
    } catch {
      mountEl.removeChild(canvas);
      return;
    }

    const gl = renderer.getContext();
    if (!hasFloatRenderTargetSupport(gl)) {
      renderer.dispose();
      mountEl.removeChild(canvas);
      return;
    }

    let width = container.offsetWidth;
    let height = container.offsetHeight;
    const pixelRatio = isPreview ? 0.55 : Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width;
    canvas.height = height;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);

    const BASE_CAMERA_Z = 8.8;
    const stageEl = stageRef?.current;
    const getStageHeight = () =>
      stageEl && stageEl.offsetHeight > 0 ? stageEl.offsetHeight : height;

    const stageHeight = getStageHeight();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    // Scale camera distance by (height / stageHeight) so 1 world unit (and the
    // central { } braces) stays the exact same pixel size on screen as when the
    // container only covered the Contact stage, while expanding the visible
    // frustum vertically to fit the top particle runway.
    camera.position.z = BASE_CAMERA_Z * (height / Math.max(stageHeight, 1));

    // Compute coordinate field dimensions from the camera frustum so Poisson-disk
    // sampling generates additional particles all the way to the left, right, and
    // top edges (while keeping HALF_W = 450 so nothing is stretched or enlarged).
    const effectiveW = Math.max(width, window.innerWidth || 0, 1440);
    const effectiveH = Math.max(height, 360);
    const aspect = effectiveW / effectiveH;
    const visibleWorldH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    const pxPerWorldUnit = HALF_W / 5; // mesh.scale is 5 world units per HALF_W pixels
    const visibleFieldW = visibleWorldH * aspect * pxPerWorldUnit;
    const visibleFieldH = visibleWorldH * pxPerWorldUnit;
    const fieldW = Math.max(BRACE_REF_W, Math.ceil(visibleFieldW * 1.08));
    const fieldH = Math.max(BRACE_REF_H, Math.ceil(visibleFieldH * 1.06));
    const halfFieldW = fieldW / 2;
    const halfFieldH = fieldH / 2;

    // --- Rest positions: Poisson-disk sampled, fixed density ---
    const minDistance = mapRange(DENSITY, 0, 300, 10, 2);
    const maxDistance = mapRange(DENSITY, 0, 300, 11, 3);
    const restPds = new PoissonDiskSampling({ shape: [fieldW, fieldH], minDistance, maxDistance, tries: 20 });
    const restPoints = restPds.fill() as number[][];
    const count = Math.min(restPoints.length, TEX_SIZE * TEX_SIZE);

    const posArray = new Float32Array(TEX_SIZE * TEX_SIZE * 4);
    // Nearest/target positions start out equal to rest positions — particles
    // just sit idle-twinkling until the worker below resolves with the real
    // shape-biased targets, rather than blocking the main thread to compute
    // them synchronously (that computation alone took ~3.8s in testing; the
    // real component offloads the same work to a Web Worker for this exact
    // reason — this ports that structure, just as a proper bundled worker
    // file instead of their Blob-with-inlined-library trick).
    const nearestArray = new Float32Array(TEX_SIZE * TEX_SIZE * 4);
    for (let i = 0; i < count; i++) {
      const o = i * 4;
      const nx = (restPoints[i][0] - halfFieldW) * (1 / HALF_W);
      const ny = (restPoints[i][1] - halfFieldH) * (1 / HALF_W);
      posArray[o + 0] = nx;
      posArray[o + 1] = ny;
      posArray[o + 2] = 0;
      posArray[o + 3] = 0;
      nearestArray[o + 0] = nx;
      nearestArray[o + 1] = ny;
      nearestArray[o + 2] = 0;
      nearestArray[o + 3] = 0;
    }
    const posTex = new THREE.DataTexture(posArray, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat, THREE.FloatType);
    posTex.needsUpdate = true;
    const posNearestTex = new THREE.DataTexture(nearestArray, TEX_SIZE, TEX_SIZE, THREE.RGBAFormat, THREE.FloatType);
    posNearestTex.needsUpdate = true;

    // --- Target positions: shape-density-weighted Poisson + nearest-match,
    // computed off-thread ---
    const stageCenterCssY = stageEl
      ? stageEl.offsetTop + stageEl.offsetHeight * 0.5
      : height * 0.5;
    const offsetCssY = stageCenterCssY - height * 0.5;
    const braceCenterFieldY =
      halfFieldH + (height > 0 ? (offsetCssY / height) * visibleFieldH : 0);
    const centerYRatio = braceCenterFieldY / fieldH;
    const braceCenterYNorm = (braceCenterFieldY - halfFieldH) / HALF_W;
    const shapeData = rasterizeBraces(fieldW, fieldH, centerYRatio);
    const shapeAlpha = new Uint8ClampedArray(fieldW * fieldH);
    for (let p = 0; p < fieldW * fieldH; p++) shapeAlpha[p] = shapeData.data[p * 4 + 3];

    const nearestWorker = new Worker(new URL("../lib/contact-particles-worker.ts", import.meta.url));
    nearestWorker.onmessage = (e: MessageEvent<{ nearest: Float32Array }>) => {
      const nearest = e.data.nearest;
      for (let i = 0; i < count; i++) {
        const o = i * 4;
        nearestArray[o + 0] = (nearest[i * 2] - halfFieldW) * (1 / HALF_W);
        nearestArray[o + 1] = (nearest[i * 2 + 1] - halfFieldH) * (1 / HALF_W);
      }
      posNearestTex.needsUpdate = true;
      nearestWorker.terminate();
    };
    nearestWorker.postMessage(
      { restPoints: restPoints.slice(0, count), shapeAlpha, width: fieldW, height: fieldH, density: DENSITY },
      { transfer: [shapeAlpha.buffer] }
    );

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

    const simScene = new THREE.Scene();
    const simCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const state = { hoverProgress: 0, pushProgress: 0 };

    const simMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPosition: { value: posTex },
        uPosRefs: { value: posTex },
        uPosNearest: { value: posNearestTex },
        uTime: { value: 0 },
        uIsHovering: { value: 0 },
      },
      vertexShader: /* glsl */ `
        void main() {
          gl_Position = vec4(position, 1.0);
        }
      `,
      // Ported near-verbatim from the real sim fragment shader. `disp` stays
      // (0,0) in their source too (dead code, never reassigned) — kept only
      // because removing it would diverge from the verified original.
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uPosition;
        uniform sampler2D uPosRefs;
        uniform sampler2D uPosNearest;
        uniform float uTime;
        uniform float uIsHovering;

        vec2 hash(vec2 p) {
          p = vec2(dot(p, vec2(2127.1, 81.17)), dot(p, vec2(1269.5, 283.37)));
          return fract(sin(p) * 43758.5453);
        }

        void main() {
          vec2 simTexCoords = gl_FragCoord.xy / vec2(${TEX_SIZE.toFixed(1)}, ${TEX_SIZE.toFixed(1)});
          vec4 pFrame = texture2D(uPosition, simTexCoords);

          float scale = pFrame.z;
          float velocity = pFrame.w;
          vec2 refPos = texture2D(uPosRefs, simTexCoords).xy;
          vec2 nearestPos = texture2D(uPosNearest, simTexCoords).xy;
          float seed = hash(simTexCoords).x;
          float seed2 = hash(simTexCoords).y;

          float time = uTime * .5;
          float lifeEnd = 3. + sin(seed2 * 100.) * 1.;
          float lifeTime = mod((seed * 100.) + time, lifeEnd);

          vec2 disp = vec2(0., 0.);
          vec2 pos = pFrame.xy;

          float distRadius = 0.15;

          vec2 targetPos = refPos;
          targetPos = mix(targetPos, nearestPos, uIsHovering * uIsHovering);

          vec2 direction = normalize(targetPos - pos);
          direction *= .01;

          float dist = length(targetPos - pos);
          float distStrength = smoothstep(distRadius, 0., dist);

          if (dist > 0.005) {
            pos += direction * distStrength;
          }

          if (lifeTime < .01) {
            pos = refPos;
            pFrame.xy = refPos;
            scale = 0.;
          }

          float targetScale = smoothstep(.01, 0.5, lifeTime) - smoothstep(0.5, 1., lifeTime / lifeEnd);
          targetScale += smoothstep(0.1, 0., smoothstep(0.001, .1, dist)) * 1.5 * uIsHovering;

          float scaleDiff = targetScale - scale;
          scaleDiff *= .1;
          scale += scaleDiff;

          vec2 finalPos = pos + (disp * smoothstep(0.001, distRadius, dist));
          vec2 diff = finalPos - pFrame.xy;
          diff *= .2;

          velocity = smoothstep(distRadius, .001, dist) * uIsHovering;

          vec4 frame = vec4(pFrame.xy + diff, scale, velocity);
          gl_FragColor = frame;
        }
      `,
    });
    simScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), simMaterial));

    // --- Render geometry: one point per particle, uv indexes the position texture ---
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const tx = i % TEX_SIZE;
      const ty = Math.floor(i / TEX_SIZE);
      uvs[i * 2] = tx / TEX_SIZE;
      uvs[i * 2 + 1] = ty / TEX_SIZE;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

    const PARTICLES_SCALE = 0.6;
    let particleScale = (width / pixelRatio / 2000) * PARTICLES_SCALE;
    const halfFieldHNorm = halfFieldH / HALF_W;

    const renderMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPosition: { value: posTex },
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(THEME_COLORS[initialTheme].color1) },
        uColor2: { value: new THREE.Color(THEME_COLORS[initialTheme].color2) },
        uColor3: { value: new THREE.Color(THEME_COLORS[initialTheme].color3) },
        uAlpha: { value: 1 },
        uIsHovering: { value: 0 },
        uPulseProgress: { value: 0 },
        uRez: { value: new THREE.Vector2(width, height) },
        uParticleScale: { value: particleScale },
        uPixelRatio: { value: pixelRatio },
        uColorScheme: { value: THEME_COLORS[initialTheme].scheme },
        uHalfFieldHNorm: { value: halfFieldHNorm },
        uBraceCenterYNorm: { value: braceCenterYNorm },
        uScrollFill: { value: isPreview ? 1.0 : 0.25 },
      },
      vertexShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uPosition;
        uniform float uTime;
        uniform float uParticleScale;
        uniform float uPixelRatio;
        uniform int uColorScheme;
        uniform float uIsHovering;
        uniform float uPulseProgress;
        uniform float uHalfFieldHNorm;
        uniform float uBraceCenterYNorm;
        uniform float uScrollFill;

        varying float vVelocity;
        varying vec2 vLocalPos;
        varying float vScale;

        ${SNOISE_GLSL}

        void main() {
          vec4 pos = texture2D(uPosition, uv);

          // Normalized vertical coordinate: 0.0 at the top of the transition gap
          // right below #skills, 1.0 at the bottom of #contact (since mesh.scale.y < 0).
          float normY = clamp((pos.y + uHalfFieldHNorm) / (2.0 * uHalfFieldHNorm), 0.0, 1.0);
          float pSeed = fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);

          // Progressive particle density ramp across the top transition gap:
          // starts sparse at the top of the runway and smoothly fills in more and
          // more particles both downward in space and as the user scrolls down.
          float spatialRamp = smoothstep(0.01, 0.26, normY);
          float scrollBoost = mix(0.35, 1.0, uScrollFill);
          float fillThreshold = mix(spatialRamp * scrollBoost, 1.0, smoothstep(0.18, 0.30, normY));
          float gapGate = smoothstep(pSeed - 0.07, pSeed + 0.07, fillThreshold);

          vScale = pos.z * gapGate;

          // Early vertex cull for particles in the dark phase of their twinkle cycle
          // or gated out in the top transition gap (skips all 4 3D simplex noise calls)
          if (vScale <= 0.1) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vVelocity = 0.0;
            vLocalPos = vec2(0.0);
            return;
          }

          float noiseX2 = snoise(vec3(vec2(pos.xy * .5), uTime * .15 + 45.));
          float noiseY2 = snoise(vec3(vec2(pos.xy * .5), uTime * .15 + 87.));

          vec2 pulseOrigin = vec2(0.0, uBraceCenterYNorm);
          float cDist = length(pos.xy - pulseOrigin);
          float progress = uPulseProgress;
          float t = smoothstep(progress - .25, progress, cDist) - smoothstep(progress, progress + .25, cDist);
          t *= smoothstep(1., .0, cDist);
          pos.xy = pulseOrigin + (pos.xy - pulseOrigin) * (1. + (t * .02));

          float dist = smoothstep(0., 0.9, pos.w) * uIsHovering;
          if (dist > 0.001) {
            float noiseX = snoise(vec3(vec2(pos.xy * 10.), uTime * .2 + 100.));
            float noiseY = snoise(vec3(vec2(pos.xy * 10.), uTime * .2));
            pos.y += noiseY * 0.005 * dist;
            pos.x += noiseX * 0.005 * dist;
          }
          pos.y += noiseY2 * 0.02;
          pos.x += noiseX2 * 0.02;

          vVelocity = pos.w;
          vLocalPos = pos.xy;
          vec4 viewSpace = modelViewMatrix * vec4(vec3(pos.xy, 0.), 1.0);
          gl_Position = projectionMatrix * viewSpace;

          float minScale = .25;
          minScale += float(uColorScheme) * .75;

          gl_PointSize = (((vScale * 7.) * (uPixelRatio * 0.5) * uParticleScale) + (minScale * uPixelRatio)) * gapGate;
        }
      `,
      // Their fragment shader computes an sdRoundBox value but never uses it
      // in the final alpha — only the circular `disc` mask does. Kept as
      // plain circles to match what actually renders, not what's unused.
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vLocalPos;
        varying float vScale;
        varying float vVelocity;

        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        uniform float uAlpha;
        uniform int uColorScheme;

        void main() {
          vec2 uv = gl_PointCoord.xy - vec2(0.5);
          uv.y *= -1.;

          float h = 0.8;
          float progress = vVelocity;
          vec3 col = mix(mix(uColor1, uColor2, progress / h), mix(uColor2, uColor3, (progress - h) / (1.0 - h)), step(h, progress));
          vec3 color = col;

          float disc = smoothstep(.5, .45, length(uv));
          float a = uAlpha * disc * smoothstep(0.1, 0.2, vScale);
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
    // Y-flipped: canvas rasterization is Y-down, WebGL is Y-up.
    mesh.scale.set(5, -5, 5);
    scene.add(mesh);

    // Hover is fast (0.5s, power3.out) — matching the real component, not a
    // multi-second buildup. `pushProgress` drives a brief radial pulse.
    const hoverTarget = stageRef?.current ?? container;
    let hoverTween: gsap.core.Tween | null = null;
    let pushTween: gsap.core.Tween | null = null;
    function onEnter() {
      hoverTween?.kill();
      hoverTween = gsap.to(state, { hoverProgress: 1, duration: 0.5, ease: "power3.out" });
      pushTween?.kill();
      pushTween = gsap.fromTo(state, { pushProgress: 0 }, { pushProgress: 1, duration: 2, delay: 0.1, ease: "power2.out" });
    }
    function onLeave() {
      hoverTween?.kill();
      hoverTween = gsap.to(state, { hoverProgress: 0, duration: 0.5, ease: "power3.out" });
      pushTween?.kill();
      pushTween = gsap.fromTo(state, { pushProgress: 0 }, { pushProgress: 1, duration: 2, ease: "power2.out" });
    }
    if (!isPreview) {
      hoverTarget.addEventListener("pointerenter", onEnter);
      hoverTarget.addEventListener("pointerleave", onLeave);
    }

    function onThemeChange(e: Event) {
      const theme = (e as CustomEvent<Theme>).detail;
      const palette = THEME_COLORS[theme];
      (renderMaterial.uniforms.uColor1.value as THREE.Color).set(palette.color1);
      (renderMaterial.uniforms.uColor2.value as THREE.Color).set(palette.color2);
      (renderMaterial.uniforms.uColor3.value as THREE.Color).set(palette.scheme ? palette.color3 : palette.color3);
      renderMaterial.uniforms.uColorScheme.value = palette.scheme;
    }
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);

    let visible = true;
    let targetScrollFill = isPreview ? 1.0 : 0.25;
    let currentScrollFill = targetScrollFill;
    function updateScrollFill() {
      if (isPreview || !visible || !container) return;
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Progress from 0 when the top of the transition gap enters the bottom of
      // the viewport, to 1 as the Contact stage approaches full view.
      const raw = (vh - rect.top) / (vh * 0.85);
      targetScrollFill = Math.max(0, Math.min(1, raw));
    }
    if (!isPreview) {
      updateScrollFill();
      window.addEventListener("scroll", updateScrollFill, { passive: true });
    }

    const startTime = performance.now();

    function frame() {
      const now = (performance.now() - startTime) / 1000;

      if (isPreview) {
        state.hoverProgress = 0.65 + 0.35 * Math.sin(now * 1.2);
      } else {
        currentScrollFill += (targetScrollFill - currentScrollFill) * 0.08;
        renderMaterial.uniforms.uScrollFill.value = currentScrollFill;
      }

      const audio = getAudioEnergy();
      const effectiveHover = Math.min(
        1,
        state.hoverProgress + audio.bass * 0.65
      );
      particleScale =
        (width / pixelRatio / 2000) *
        PARTICLES_SCALE *
        (1 + audio.bass * 0.22);

      simMaterial.uniforms.uPosition.value = everRendered ? rt1.texture : posTex;
      simMaterial.uniforms.uTime.value = now;
      simMaterial.uniforms.uIsHovering.value = effectiveHover;

      renderer.setRenderTarget(rt2);
      renderer.render(simScene, simCamera);
      renderer.setRenderTarget(null);

      renderMaterial.uniforms.uPosition.value = everRendered ? rt2.texture : posTex;
      renderMaterial.uniforms.uTime.value = now;
      renderMaterial.uniforms.uParticleScale.value = particleScale;
      renderMaterial.uniforms.uIsHovering.value = effectiveHover;
      renderMaterial.uniforms.uPulseProgress.value = state.pushProgress;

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
    function loop() {
      raf = requestAnimationFrame(loop);
      if (visible && (!isPreview || isPreviewActiveRef.current)) {
        frame();
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    observer.observe(container);

    function resize() {
      if (!container) return;
      width = container.offsetWidth;
      height = container.offsetHeight;
      canvas.width = width;
      canvas.height = height;
      renderer.setSize(width, height, false);
      camera.position.z = BASE_CAMERA_Z * (height / Math.max(getStageHeight(), 1));
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderMaterial.uniforms.uRez.value = new THREE.Vector2(width, height);
      renderMaterial.uniforms.uPixelRatio.value = pixelRatio;
      updateScrollFill();
    }
    window.addEventListener("resize", resize);
    // Catches content-driven size changes (e.g. a late font-load reflow
    // changing the footer's height) that a window-resize-only listener
    // would miss, since the container's own size can change independent of
    // the viewport.
    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);
    if (stageEl) resizeObserver.observe(stageEl);

    loop();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      nearestWorker.terminate();
      hoverTween?.kill();
      pushTween?.kill();
      window.removeEventListener("resize", resize);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
      if (!isPreview) {
        window.removeEventListener("scroll", updateScrollFill);
        hoverTarget.removeEventListener("pointerenter", onEnter);
        hoverTarget.removeEventListener("pointerleave", onLeave);
      }
      geometry.dispose();
      renderMaterial.dispose();
      simMaterial.dispose();
      posTex.dispose();
      posNearestTex.dispose();
      rt1.dispose();
      rt2.dispose();
      renderer.dispose();
      if (canvas.parentElement) canvas.parentElement.removeChild(canvas);
    };
  }, [containerRef, stageRef, isPreview]);

  return <div ref={canvasContainerRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}

"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getAudioEnergy, playMorphSound } from "@/lib/audio";
import { THEME_CHANGE_EVENT, type Theme } from "@/lib/theme";

const PARTICLE_COUNT = 8000;
const AMBIENT_COUNT = 1800;
const FLUID_SIZE = 64;
const TWO_PI = Math.PI * 2;

export type SkillShapeConfig = {
  id: string;
  label: string;
  shapeName: string;
  topologySpec: string;
  subtitle: string;
  accentDark: string;
  accentLight: string;
};

export const SKILL_SHAPES: SkillShapeConfig[] = [
  {
    id: "ast-prism",
    label: "Languages",
    shapeName: "4D SYNTAX HYPERCUBE",
    topologySpec: "16-Node Tesseract · 32 Edges",
    subtitle: "Core syntax, memory models & type systems across 11 languages",
    accentDark: "#a599ff",
    accentLight: "#4f3fd6",
  },
  {
    id: "atomic-gyro",
    label: "Frameworks & Libraries",
    shapeName: "COMPONENT GYROSCOPE",
    topologySpec: "3-Axis Orbital Gimbal + UI Planes",
    subtitle: "Reactive UI trees, SSR pipelines & native mobile architectures",
    accentDark: "#38bdf8",
    accentLight: "#0284c7",
  },
  {
    id: "relational-spindle",
    label: "Databases & Backend",
    shapeName: "RELATIONAL CYLINDER STACK",
    topologySpec: "3 Storage Platters · 8 Query Buses",
    subtitle: "ACID schemas, real-time replication & high-throughput APIs",
    accentDark: "#34d399",
    accentLight: "#059669",
  },
  {
    id: "geodesic-collider",
    label: "Game Engines",
    shapeName: "GEODESIC MESH COLLIDER",
    topologySpec: "Icosahedral Wireframe + Orbitals",
    subtitle: "Real-time 3D/2D physics, custom shaders & state machines",
    accentDark: "#a3e635",
    accentLight: "#4d7c0f",
  },
  {
    id: "neural-cortex",
    label: "AI & APIs",
    shapeName: "NEURAL SYNAPSE GRAPH",
    topologySpec: "4-Layer Cortex · 32 Nodes",
    subtitle: "Multimodal LLM inference, geospatial routing & Stripe webhooks",
    accentDark: "#f472b6",
    accentLight: "#be185d",
  },
  {
    id: "git-mobius",
    label: "Tools & Platforms",
    shapeName: "CI/CD INFINITY DAG",
    topologySpec: "Twisted Lemniscate + Branch Arcs",
    subtitle: "Distributed version control, edge deployments & live telemetry",
    accentDark: "#fbbf24",
    accentLight: "#b45309",
  },
];

function fract(x: number): number {
  return x - Math.floor(x);
}

function clamp01(x: number): number {
  return Math.min(Math.max(x, 0), 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-6));
  return t * t * (3 - 2 * t);
}

function hash(i: number, seed: number): number {
  const n = Math.sin((i + seed * 1013) * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

type ShapePose = {
  tilt: [number, number, number];
  posX: number;
  posY: number;
  camZ: number;
  fov: number;
};

type ShapeLook = {
  baseAlpha: number;
  depthNear: number;
  depthFar: number;
  depthFloor: number;
  sharp: number;
  glow: number;
  rimPow: number;
  colorDark: string;
  colorLight: string;
  fluidTint: number;
  fluidCurve: number;
  fluidGlow: number;
};

type ProceduralShape = {
  name: string;
  pose: ShapePose;
  flowRate: number;
  flow0: number;
  look: ShapeLook;
  latticeData: Float32Array;
  rotMat: THREE.Matrix4;
  radius: number;
  evalParticle: (
    idx: number,
    flow: number,
    outPos: Float32Array,
    outAlpha: Float32Array
  ) => void;
};

/**
 * Generates 6 100% original procedural 3D particle sculptures tailored to each
 * engineering capability domain. Every shape maps 8,000 particles onto an
 * animated parametric 3D/4D manifold.
 */
function createOriginalShapes(): ProceduralShape[] {
  const makeRot = (tilt: [number, number, number]) =>
    new THREE.Matrix4().makeRotationFromEuler(
      new THREE.Euler(tilt[0], tilt[1], tilt[2], "ZYX")
    );

  const applyRot = (
    m: THREE.Matrix4,
    x: number,
    y: number,
    z: number,
    out: Float32Array,
    idx3: number
  ) => {
    const e = m.elements;
    out[idx3] = e[0] * x + e[4] * y + e[8] * z;
    out[idx3 + 1] = e[1] * x + e[5] * y + e[9] * z;
    out[idx3 + 2] = e[2] * x + e[6] * y + e[10] * z;
  };

  // =========================================================================
  // 1. 4D SYNTAX HYPERCUBE (Languages)
  // 16 vertices in R^4 connected by 32 edges + 2 orthogonal syntax rings
  // =========================================================================
  const hypercubeVerts4D: [number, number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    hypercubeVerts4D.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ]);
  }
  const hypercubeEdges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i ^ (1 << bit);
      if (i < j) hypercubeEdges.push([i, j]);
    }
  }

  const astLattice = new Float32Array(PARTICLE_COUNT * 4);
  const edgeParticles = 5920; // 32 edges * 185 particles
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const b4 = i * 4;
    if (i < edgeParticles) {
      const edgeIdx = i % 32;
      const t = Math.floor(i / 32) / (edgeParticles / 32);
      astLattice[b4] = edgeIdx;
      astLattice[b4 + 1] = t;
      astLattice[b4 + 2] = (hash(i, 1) - 0.5) * 0.035;
      astLattice[b4 + 3] = 0; // edge mode
    } else {
      const ringI = i - edgeParticles;
      const ringCount = PARTICLE_COUNT - edgeParticles;
      const whichRing = ringI % 2;
      const u = Math.floor(ringI / 2) / (ringCount / 2);
      astLattice[b4] = u;
      astLattice[b4 + 1] = whichRing;
      astLattice[b4 + 2] = (hash(i, 2) - 0.5) * 0.06;
      astLattice[b4 + 3] = 1; // orbital syntax ring mode
    }
  }

  // Proj cache for 16 4D vertices per frame
  const projVerts = new Float32Array(16 * 3);
  let lastAstFlow = -999999;

  // =========================================================================
  // 2. COMPONENT GYROSCOPE (Frameworks & Libraries)
  // Central reactive nucleus + 3 tilted atomic electron orbits + 2 UI planes
  // =========================================================================
  const gyroLattice = new Float32Array(PARTICLE_COUNT * 4);
  const nucleusCount = 1300;
  const orbitCount = 4500; // 3 orbits * 1500
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const b4 = i * 4;
    if (i < nucleusCount) {
      // Fibonacci sphere nucleus
      const u = (i + 0.5) / nucleusCount;
      const phi = Math.acos(1 - 2 * u);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      gyroLattice[b4] = phi;
      gyroLattice[b4 + 1] = theta;
      gyroLattice[b4 + 2] = hash(i, 3);
      gyroLattice[b4 + 3] = 0; // nucleus
    } else if (i < nucleusCount + orbitCount) {
      const oi = i - nucleusCount;
      const orbitIdx = oi % 3;
      const strand = Math.floor(oi / 3) % 5;
      const u = Math.floor(oi / 15) / (orbitCount / 15);
      gyroLattice[b4] = u;
      gyroLattice[b4 + 1] = orbitIdx;
      gyroLattice[b4 + 2] = (strand - 2) * 0.028;
      gyroLattice[b4 + 3] = 1; // gimbal orbit
    } else {
      // Isometric UI component card frames
      const pi = i - (nucleusCount + orbitCount);
      const planeTotal = PARTICLE_COUNT - (nucleusCount + orbitCount);
      const whichPlane = pi % 2;
      const idxInPlane = Math.floor(pi / 2);
      const halfTotal = Math.floor(planeTotal / 2);
      // Perimeter + grid lines of a modular UI card
      const u = idxInPlane / Math.max(halfTotal, 1);
      gyroLattice[b4] = u;
      gyroLattice[b4 + 1] = whichPlane;
      gyroLattice[b4 + 2] = hash(i, 4);
      gyroLattice[b4 + 3] = 2; // UI plane
    }
  }

  // =========================================================================
  // 3. RELATIONAL CYLINDER STACK (Databases & Backend)
  // 3 horizontal storage platters with sector tracks + 8 vertical query buses
  // =========================================================================
  const dbLattice = new Float32Array(PARTICLE_COUNT * 4);
  const platterParticles = 5760; // 3 platters * 1920
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const b4 = i * 4;
    if (i < platterParticles) {
      const tier = i % 3; // 0, 1, 2
      const idxInTier = Math.floor(i / 3);
      const tracks = 12;
      const trackIdx = idxInTier % tracks;
      const angleU = Math.floor(idxInTier / tracks) / (1920 / tracks);
      dbLattice[b4] = tier;
      dbLattice[b4 + 1] = trackIdx / (tracks - 1);
      dbLattice[b4 + 2] = angleU;
      dbLattice[b4 + 3] = 0; // platter
    } else {
      const bi = i - platterParticles;
      const busTotal = PARTICLE_COUNT - platterParticles;
      const busIdx = bi % 8;
      const v = Math.floor(bi / 8) / (busTotal / 8);
      dbLattice[b4] = busIdx;
      dbLattice[b4 + 1] = v;
      dbLattice[b4 + 2] = (hash(i, 5) - 0.5) * 0.04;
      dbLattice[b4 + 3] = 1; // vertical query stream
    }
  }

  // =========================================================================
  // 4. GEODESIC MESH COLLIDER (Game Engines)
  // Subdivided icosahedral wireframe + vertex normals + physics orbital field
  // =========================================================================
  const geoLattice = new Float32Array(PARTICLE_COUNT * 4);
  {
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map(([x, y, z]) => {
      const l = Math.hypot(x, y, z);
      return [x / l, y / l, z / l] as [number, number, number];
    });

    const faces: [number, number, number][] = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];

    // Collect subdivided geodesic edges (frequency = 3)
    const segs: [[number, number, number], [number, number, number]][] = [];
    const edgeSet = new Set<string>();
    const addSeg = (a: [number, number, number], b: [number, number, number]) => {
      const ka = a.map((v) => Math.round(v * 1000)).join(",");
      const kb = b.map((v) => Math.round(v * 1000)).join(",");
      const key = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        segs.push([a, b]);
      }
    };

    const freq = 2;
    for (const [ia, ib, ic] of faces) {
      const A = rawVerts[ia], B = rawVerts[ib], C = rawVerts[ic];
      const grid: [number, number, number][][] = [];
      for (let r = 0; r <= freq; r++) {
        grid[r] = [];
        for (let c = 0; c <= freq - r; c++) {
          const u = r / freq;
          const v = c / freq;
          const w = 1 - u - v;
          const px = w * A[0] + u * B[0] + v * C[0];
          const py = w * A[1] + u * B[1] + v * C[1];
          const pz = w * A[2] + u * B[2] + v * C[2];
          const len = Math.hypot(px, py, pz);
          grid[r][c] = [px / len, py / len, pz / len];
        }
      }
      for (let r = 0; r < freq; r++) {
        for (let c = 0; c < freq - r; c++) {
          addSeg(grid[r][c], grid[r + 1][c]);
          addSeg(grid[r][c], grid[r][c + 1]);
          addSeg(grid[r + 1][c], grid[r][c + 1]);
        }
      }
    }

    const meshParticles = 5200;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const b4 = i * 4;
      if (i < meshParticles) {
        const seg = segs[i % segs.length];
        const t = Math.floor(i / segs.length) / Math.ceil(meshParticles / segs.length);
        const px = seg[0][0] + (seg[1][0] - seg[0][0]) * t;
        const py = seg[0][1] + (seg[1][1] - seg[0][1]) * t;
        const pz = seg[0][2] + (seg[1][2] - seg[0][2]) * t;
        geoLattice[b4] = px;
        geoLattice[b4 + 1] = py;
        geoLattice[b4 + 2] = pz;
        geoLattice[b4 + 3] = 0; // geodesic wireframe
      } else {
        const oi = i - meshParticles;
        const orbitTotal = PARTICLE_COUNT - meshParticles;
        const ringIdx = oi % 3;
        const u = Math.floor(oi / 3) / (orbitTotal / 3);
        geoLattice[b4] = u;
        geoLattice[b4 + 1] = ringIdx;
        geoLattice[b4 + 2] = hash(i, 6);
        geoLattice[b4 + 3] = 1; // physics trajectory ring + rigidbody satellites
      }
    }
  }

  // =========================================================================
  // 5. NEURAL SYNAPSE GRAPH (AI & APIs)
  // 4 cortical layers of neuron clusters + synaptic axon pathways
  // =========================================================================
  const neuralLattice = new Float32Array(PARTICLE_COUNT * 4);
  const layerCounts = [5, 9, 9, 5];
  const layerX = [-1.62, -0.54, 0.54, 1.62];
  const layerRadii = [0.95, 1.32, 1.32, 0.95];
  const nodePositions: [number, number, number][][] = [];

  for (let l = 0; l < 4; l++) {
    const cnt = layerCounts[l];
    const rad = layerRadii[l];
    const nodes: [number, number, number][] = [];
    for (let n = 0; n < cnt; n++) {
      const a = (n / cnt) * TWO_PI + (l % 2) * (Math.PI / cnt);
      nodes.push([layerX[l], Math.sin(a) * rad, Math.cos(a) * rad]);
    }
    nodePositions.push(nodes);
  }

  const synapses: [[number, number, number], [number, number, number], number][] = [];
  for (let l = 0; l < 3; l++) {
    const srcNodes = nodePositions[l];
    const dstNodes = nodePositions[l + 1];
    for (let s = 0; s < srcNodes.length; s++) {
      for (let d = 0; d < dstNodes.length; d++) {
        // Connect nearest neighbors + cross attention links
        if ((s + d) % 2 === 0 || Math.abs(s / srcNodes.length - d / dstNodes.length) < 0.28) {
          synapses.push([srcNodes[s], dstNodes[d], l]);
        }
      }
    }
  }

  const allNodes = nodePositions.flat();
  const somaParticles = 2400;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const b4 = i * 4;
    if (i < somaParticles) {
      const nodeIdx = i % allNodes.length;
      const u = hash(i, 7);
      const v = hash(i, 8);
      const theta = u * TWO_PI;
      const phi = Math.acos(2 * v - 1);
      const r = 0.12 * Math.cbrt(hash(i, 9));
      const [nx, ny, nz] = allNodes[nodeIdx];
      neuralLattice[b4] = nx + r * Math.sin(phi) * Math.cos(theta);
      neuralLattice[b4 + 1] = ny + r * Math.sin(phi) * Math.sin(theta);
      neuralLattice[b4 + 2] = nz + r * Math.cos(phi);
      neuralLattice[b4 + 3] = 0; // neuron soma
    } else {
      const si = i - somaParticles;
      const syn = synapses[si % synapses.length];
      const t = Math.floor(si / synapses.length) / Math.ceil((PARTICLE_COUNT - somaParticles) / synapses.length);
      neuralLattice[b4] = si % synapses.length;
      neuralLattice[b4 + 1] = t;
      neuralLattice[b4 + 2] = syn[2]; // layer index 0..2
      neuralLattice[b4 + 3] = 1; // axon filament
    }
  }

  // =========================================================================
  // 6. CI/CD INFINITY DAG (Tools & Platforms)
  // 3D Twisted Möbius Lemniscate + diverging/merging Git branch arcs
  // =========================================================================
  const gitLattice = new Float32Array(PARTICLE_COUNT * 4);
  const trunkParticles = 5600;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const b4 = i * 4;
    if (i < trunkParticles) {
      const railCount = 7;
      const rail = (i % railCount) - 3; // -3..+3
      const u = Math.floor(i / railCount) / (trunkParticles / railCount);
      gitLattice[b4] = u;
      gitLattice[b4 + 1] = rail / 3;
      gitLattice[b4 + 2] = hash(i, 10);
      gitLattice[b4 + 3] = 0; // Möbius infinity ribbon
    } else {
      const bi = i - trunkParticles;
      const branchTotal = PARTICLE_COUNT - trunkParticles;
      const branchIdx = bi % 4; // 4 feature branches
      const u = Math.floor(bi / 4) / (branchTotal / 4);
      gitLattice[b4] = u;
      gitLattice[b4 + 1] = branchIdx;
      gitLattice[b4 + 2] = hash(i, 11);
      gitLattice[b4 + 3] = 1; // Git feature branch arc
    }
  }

  const shapes: ProceduralShape[] = [
    // 0: 4D Syntax Hypercube
    {
      name: "ast-prism",
      pose: {
        tilt: [0.24, 0.38, -0.18],
        posX: 0,
        posY: 0,
        camZ: 6.4,
        fov: 28,
      },
      flowRate: 0.36,
      flow0: 0,
      look: {
        baseAlpha: 0.88,
        depthNear: 1.1,
        depthFar: 1.1,
        depthFloor: 0.22,
        sharp: 0.38,
        glow: 0.98,
        rimPow: 4.8,
        colorDark: "#a599ff",
        colorLight: "#4f3fd6",
        fluidTint: 0.88,
        fluidCurve: 0.55,
        fluidGlow: 0.7,
      },
      latticeData: astLattice,
      rotMat: makeRot([0.24, 0.38, -0.18]),
      radius: 2.0,
      evalParticle(idx, flow, outPos, outAlpha) {
        if (flow !== lastAstFlow) {
          lastAstFlow = flow;
          const a1 = flow * 0.9;
          const c1 = Math.cos(a1), s1 = Math.sin(a1);
          const a2 = flow * 0.55;
          const c2 = Math.cos(a2), s2 = Math.sin(a2);

          for (let v = 0; v < 16; v++) {
            const [x0, y0, z0, w0] = hypercubeVerts4D[v];
            // 4D XW rotation
            const x1 = x0 * c1 - w0 * s1;
            const w1 = x0 * s1 + w0 * c1;
            // 4D YZ rotation
            const y1 = y0 * c2 - z0 * s2;
            const z1 = y0 * s2 + z0 * c2;
            // Stereographic projection from 4D to 3D
            const scale = 1.48 / (2.45 - w1 * 0.72);
            projVerts[v * 3] = x1 * scale;
            projVerts[v * 3 + 1] = y1 * scale;
            projVerts[v * 3 + 2] = z1 * scale;
          }
        }

        const b4 = idx * 4;
        const mode = this.latticeData[b4 + 3];
        let px: number, py: number, pz: number, alpha: number;

        if (mode < 0.5) {
          const edgeIdx = this.latticeData[b4] | 0;
          const baseT = this.latticeData[b4 + 1];
          const jitter = this.latticeData[b4 + 2];
          const [va, vb] = hypercubeEdges[edgeIdx];
          const t = fract(baseT + flow * 0.35 * (edgeIdx % 2 === 0 ? 1 : -1));
          const ax = projVerts[va * 3], ay = projVerts[va * 3 + 1], az = projVerts[va * 3 + 2];
          const bx = projVerts[vb * 3], by = projVerts[vb * 3 + 1], bz = projVerts[vb * 3 + 2];
          px = ax + (bx - ax) * t + jitter;
          py = ay + (by - ay) * t + jitter;
          pz = az + (bz - az) * t;
          // Brighter near vertices (AST nodes) and flowing token pulses
          const nodeGlow = 1 - 4 * t * (1 - t);
          alpha = 0.45 + 0.55 * nodeGlow;
        } else {
          const u = this.latticeData[b4];
          const whichRing = this.latticeData[b4 + 1];
          const spread = this.latticeData[b4 + 2];
          const ang = (u + flow * (whichRing ? -0.22 : 0.28)) * TWO_PI;
          const r = 1.72 + spread;
          if (whichRing < 0.5) {
            px = Math.cos(ang) * r;
            py = Math.sin(ang) * r * 0.32;
            pz = Math.sin(ang) * r;
          } else {
            px = Math.cos(ang) * r * 0.32;
            py = Math.sin(ang) * r;
            pz = Math.cos(ang) * r;
          }
          // Dashed bracket segments around the ring
          const bracketMask = smoothstep(0.15, 0.35, fract(u * 6));
          alpha = 0.25 + 0.65 * bracketMask;
        }

        // Slow 3D turntable rotation
        const ry = flow * 0.28;
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const rx = px * cy + pz * sy;
        const rz = pz * cy - px * sy;
        applyRot(this.rotMat, rx, py, rz, outPos, idx * 3);
        outAlpha[idx] = alpha;
      },
    },

    // 1: Component Gyroscope (Frameworks & Libraries)
    {
      name: "atomic-gyro",
      pose: {
        tilt: [0.28, -0.22, 0.12],
        posX: 0,
        posY: 0,
        camZ: 6.5,
        fov: 27,
      },
      flowRate: 0.42,
      flow0: 0,
      look: {
        baseAlpha: 0.86,
        depthNear: 1.0,
        depthFar: 1.1,
        depthFloor: 0.2,
        sharp: 0.36,
        glow: 1.02,
        rimPow: 5,
        colorDark: "#38bdf8",
        colorLight: "#0284c7",
        fluidTint: 0.9,
        fluidCurve: 0.45,
        fluidGlow: 0.7,
      },
      latticeData: gyroLattice,
      rotMat: makeRot([0.28, -0.22, 0.12]),
      radius: 2.0,
      evalParticle(idx, flow, outPos, outAlpha) {
        const b4 = idx * 4;
        const mode = this.latticeData[b4 + 3];
        let px: number, py: number, pz: number, alpha: number;

        if (mode < 0.5) {
          // Central reactive state core
          const phi = this.latticeData[b4];
          const theta = this.latticeData[b4 + 1] + flow * 0.9;
          const pulse = 0.4 + 0.04 * Math.sin(flow * 3 + phi * 4);
          px = pulse * Math.sin(phi) * Math.cos(theta);
          py = pulse * Math.cos(phi);
          pz = pulse * Math.sin(phi) * Math.sin(theta);
          alpha = 0.9;
        } else if (mode < 1.5) {
          // 3 Tilted Atomic Orbits (0°, 60°, 120°)
          const u = this.latticeData[b4];
          const orbitIdx = this.latticeData[b4 + 1] | 0;
          const offset = this.latticeData[b4 + 2];
          const speed = orbitIdx === 1 ? -0.65 : 0.65;
          const t = (u + flow * speed) * TWO_PI;

          const rx = (1.82 + offset) * Math.cos(t);
          const ry = (0.68 + offset * 0.5) * Math.sin(t);
          const rz = Math.sin(t * 2) * 0.14;

          const tiltZ = (orbitIdx * Math.PI) / 3;
          const cz = Math.cos(tiltZ), sz = Math.sin(tiltZ);
          const tx = rx * cz - ry * sz;
          const ty = rx * sz + ry * cz;

          // Precess each gimbal ring in 3D
          const prec = flow * 0.35 + orbitIdx * 1.047;
          const cp = Math.cos(prec), sp = Math.sin(prec);
          px = tx * cp + rz * sp;
          py = ty;
          pz = rz * cp - tx * sp;

          const packet = Math.pow(0.5 + 0.5 * Math.sin(t * 2 - flow * 3), 2);
          alpha = 0.38 + 0.6 * packet;
        } else {
          // Floating UI Component Wireframe Cards
          const u = this.latticeData[b4];
          const whichPlane = this.latticeData[b4 + 1];
          const seed = this.latticeData[b4 + 2];
          const side = Math.floor(u * 4);
          const segT = fract(u * 4) * 2 - 1;
          const w = 1.15, h = 0.72;
          let cx = 0, cy = 0;
          if (side === 0) { cx = segT * w; cy = h; }
          else if (side === 1) { cx = w; cy = segT * h; }
          else if (side === 2) { cx = segT * w; cy = -h; }
          else { cx = -w; cy = segT * h; }

          const zSign = whichPlane < 0.5 ? 1 : -1;
          const zBob = Math.sin(flow * 1.4 + whichPlane * Math.PI) * 0.08;
          px = cx + (seed - 0.5) * 0.02;
          py = cy + (seed - 0.5) * 0.02;
          pz = zSign * 0.92 + zBob;
          alpha = 0.42;
        }

        applyRot(this.rotMat, px, py, pz, outPos, idx * 3);
        outAlpha[idx] = alpha;
      },
    },

    // 2: Relational Cylinder Stack (Databases & Backend)
    {
      name: "relational-spindle",
      pose: {
        tilt: [0.42, 0, -0.16],
        posX: 0,
        posY: 0,
        camZ: 6.6,
        fov: 27,
      },
      flowRate: 0.38,
      flow0: 0,
      look: {
        baseAlpha: 0.88,
        depthNear: 0.95,
        depthFar: 1.15,
        depthFloor: 0.18,
        sharp: 0.38,
        glow: 0.96,
        rimPow: 5,
        colorDark: "#34d399",
        colorLight: "#059669",
        fluidTint: 0.88,
        fluidCurve: 0.5,
        fluidGlow: 0.68,
      },
      latticeData: dbLattice,
      rotMat: makeRot([0.42, 0, -0.16]),
      radius: 2.0,
      evalParticle(idx, flow, outPos, outAlpha) {
        const b4 = idx * 4;
        const mode = this.latticeData[b4 + 3];
        let px: number, py: number, pz: number, alpha: number;

        if (mode < 0.5) {
          const tier = this.latticeData[b4]; // 0, 1, 2
          const rNorm = this.latticeData[b4 + 1];
          const angleU = this.latticeData[b4 + 2];

          const dir = tier === 1 ? -1 : 1;
          const spin = flow * dir * (0.65 - rNorm * 0.25);
          const ang = (angleU + spin) * TWO_PI;
          const r = 0.42 + rNorm * 1.24;

          const sectorGap = smoothstep(0.06, 0.14, fract(angleU * 8));
          const tierY = (tier - 1) * 0.82;
          const waveY = Math.sin(ang * 3 + flow * 2) * 0.025;

          px = Math.cos(ang) * r;
          py = tierY + waveY;
          pz = Math.sin(ang) * r;
          alpha = (0.35 + 0.6 * rNorm) * (0.25 + 0.75 * sectorGap);
        } else {
          // Vertical query bus streams
          const busIdx = this.latticeData[b4];
          const v = this.latticeData[b4 + 1];
          const jitter = this.latticeData[b4 + 2];
          const busAngle = (busIdx / 8) * TWO_PI + flow * 0.15;
          const busRad = busIdx % 2 === 0 ? 0.78 : 1.38;

          const dir = busIdx % 2 === 0 ? 1 : -1;
          const yProgress = fract(v + flow * 0.85 * dir);
          px = Math.cos(busAngle) * busRad + jitter;
          py = (yProgress * 2 - 1) * 1.18;
          pz = Math.sin(busAngle) * busRad + jitter;

          const packet = Math.pow(Math.sin(yProgress * Math.PI), 1.6);
          alpha = 0.35 + 0.65 * packet;
        }

        applyRot(this.rotMat, px, py, pz, outPos, idx * 3);
        outAlpha[idx] = alpha;
      },
    },

    // 3: Geodesic Mesh Collider (Game Engines)
    {
      name: "geodesic-collider",
      pose: {
        tilt: [0.32, 0.25, -0.24],
        posX: 0,
        posY: 0,
        camZ: 6.5,
        fov: 27,
      },
      flowRate: 0.4,
      flow0: 0,
      look: {
        baseAlpha: 0.9,
        depthNear: 0.95,
        depthFar: 1.1,
        depthFloor: 0.2,
        sharp: 0.4,
        glow: 0.95,
        rimPow: 5,
        colorDark: "#a3e635",
        colorLight: "#4d7c0f",
        fluidTint: 0.88,
        fluidCurve: 0.45,
        fluidGlow: 0.68,
      },
      latticeData: geoLattice,
      rotMat: makeRot([0.32, 0.25, -0.24]),
      radius: 2.1,
      evalParticle(idx, flow, outPos, outAlpha) {
        const b4 = idx * 4;
        const mode = this.latticeData[b4 + 3];
        let px: number, py: number, pz: number, alpha: number;

        if (mode < 0.5) {
          const nx = this.latticeData[b4];
          const ny = this.latticeData[b4 + 1];
          const nz = this.latticeData[b4 + 2];
          // Harmonic vertex displacement shader wave
          const disp =
            1.22 +
            0.09 * Math.sin(nx * 5 + flow * 2.4) * Math.cos(ny * 5 - flow * 1.8);
          const x0 = nx * disp;
          const y0 = ny * disp;
          const z0 = nz * disp;

          const ry = flow * 0.45;
          const cy = Math.cos(ry), sy = Math.sin(ry);
          px = x0 * cy + z0 * sy;
          py = y0;
          pz = z0 * cy - x0 * sy;
          alpha = 0.82;
        } else {
          const u = this.latticeData[b4];
          const ringIdx = this.latticeData[b4 + 1] | 0;
          const seed = this.latticeData[b4 + 2];
          const speed = (ringIdx === 1 ? -0.55 : 0.65) * (1 + ringIdx * 0.12);
          const ang = (u + flow * speed) * TWO_PI;
          const rad = 1.68 + ringIdx * 0.18;

          let rx = Math.cos(ang) * rad;
          let ry = Math.sin(ang) * rad * 0.25;
          let rz = Math.sin(ang) * rad;

          // Cluster some particles into orbiting rigid-body spheres along the trajectory
          const satPhase = fract(u * 3);
          if (satPhase < 0.18) {
            const satR = 0.11 * Math.cbrt(seed);
            const sTheta = seed * TWO_PI * 7;
            const sPhi = satPhase / 0.18 * Math.PI;
            rx += satR * Math.sin(sPhi) * Math.cos(sTheta);
            ry += satR * Math.cos(sPhi);
            rz += satR * Math.sin(sPhi) * Math.sin(sTheta);
            alpha = 0.98;
          } else {
            alpha = 0.35 + 0.45 * (1 - satPhase);
          }

          const inc = (ringIdx - 1) * 0.58;
          const ci = Math.cos(inc), si = Math.sin(inc);
          px = rx * ci - ry * si;
          py = rx * si + ry * ci;
          pz = rz;
        }

        applyRot(this.rotMat, px, py, pz, outPos, idx * 3);
        outAlpha[idx] = alpha;
      },
    },

    // 4: Neural Synapse Graph (AI & APIs)
    {
      name: "neural-cortex",
      pose: {
        tilt: [0.18, -0.32, 0.08],
        posX: 0,
        posY: 0,
        camZ: 6.7,
        fov: 27,
      },
      flowRate: 0.48,
      flow0: 0,
      look: {
        baseAlpha: 0.9,
        depthNear: 0.9,
        depthFar: 1.15,
        depthFloor: 0.18,
        sharp: 0.36,
        glow: 1.04,
        rimPow: 5,
        colorDark: "#f472b6",
        colorLight: "#be185d",
        fluidTint: 0.9,
        fluidCurve: 0.4,
        fluidGlow: 0.72,
      },
      latticeData: neuralLattice,
      rotMat: makeRot([0.18, -0.32, 0.08]),
      radius: 2.1,
      evalParticle(idx, flow, outPos, outAlpha) {
        const b4 = idx * 4;
        const mode = this.latticeData[b4 + 3];
        let px: number, py: number, pz: number, alpha: number;

        // Forward-propagation activation wave sweeping across X
        const waveX = ((flow * 1.35) % 4.4) - 2.2;

        if (mode < 0.5) {
          px = this.latticeData[b4];
          py = this.latticeData[b4 + 1];
          pz = this.latticeData[b4 + 2];
          const fire = Math.exp(-Math.pow((px - waveX) * 2.1, 2));
          alpha = 0.52 + 0.48 * fire;
        } else {
          const synIdx = this.latticeData[b4] | 0;
          const baseT = this.latticeData[b4 + 1];
          const layerIdx = this.latticeData[b4 + 2];
          const [src, dst] = synapses[synIdx];

          const t = fract(baseT + flow * 0.55);
          const invT = 1 - t;
          // Smooth S-curve interpolation between cortical layers
          const s = t * t * (3 - 2 * t);
          const arch = Math.sin(t * Math.PI) * 0.12 * (synIdx % 2 === 0 ? 1 : -1);

          px = src[0] * invT + dst[0] * t;
          py = src[1] * (1 - s) + dst[1] * s + arch;
          pz = src[2] * (1 - s) + dst[2] * s + arch * 0.5;

          const pulse = Math.pow(Math.sin(t * Math.PI), 1.5);
          const layerPulse = 0.5 + 0.5 * Math.sin(flow * 3 - layerIdx * 1.2 + synIdx);
          alpha = (0.22 + 0.72 * pulse * layerPulse);
        }

        // Gentle orbital sway
        const sway = Math.sin(flow * 0.6) * 0.18;
        const cs = Math.cos(sway), ss = Math.sin(sway);
        const rx = px * cs + pz * ss;
        const rz = pz * cs - px * ss;
        applyRot(this.rotMat, rx, py, rz, outPos, idx * 3);
        outAlpha[idx] = alpha;
      },
    },

    // 5: CI/CD Infinity DAG (Tools & Platforms)
    {
      name: "git-mobius",
      pose: {
        tilt: [0.36, 0.14, -0.22],
        posX: 0,
        posY: 0,
        camZ: 6.5,
        fov: 27,
      },
      flowRate: 0.36,
      flow0: 0,
      look: {
        baseAlpha: 0.88,
        depthNear: 0.95,
        depthFar: 1.1,
        depthFloor: 0.2,
        sharp: 0.38,
        glow: 0.96,
        rimPow: 5,
        colorDark: "#fbbf24",
        colorLight: "#b45309",
        fluidTint: 0.88,
        fluidCurve: 0.45,
        fluidGlow: 0.68,
      },
      latticeData: gitLattice,
      rotMat: makeRot([0.36, 0.14, -0.22]),
      radius: 2.1,
      evalParticle(idx, flow, outPos, outAlpha) {
        const b4 = idx * 4;
        const mode = this.latticeData[b4 + 3];
        let px: number, py: number, pz: number, alpha: number;

        if (mode < 0.5) {
          const u = this.latticeData[b4];
          const rail = this.latticeData[b4 + 1]; // -1..+1
          const t = (u + flow * 0.45) * TWO_PI;

          // 3D Lemniscate of Bernoulli with Möbius half-twist
          const denom = 1 + Math.sin(t) * Math.sin(t);
          const scale = 1.92;
          const cx = (scale * Math.cos(t)) / denom;
          const cy = (scale * Math.sin(t) * Math.cos(t)) / denom;
          const cz = 0.58 * Math.sin(t);

          const twist = t * 0.5 + flow * 0.8;
          const ribbonW = 0.24 * rail;
          px = cx + ribbonW * Math.cos(twist) * 0.45;
          py = cy + ribbonW * Math.sin(twist);
          pz = cz + ribbonW * Math.cos(twist);

          const commitNode = Math.pow(0.5 + 0.5 * Math.cos(t * 6), 4);
          alpha = 0.42 + 0.56 * commitNode;
        } else {
          // Diverging & merging Git feature branch arcs
          const u = this.latticeData[b4];
          const branchIdx = this.latticeData[b4 + 1] | 0;
          const t = fract(u + flow * 0.52);
          const arcSpan = Math.sin(t * Math.PI); // 0 at diverge/merge, 1 at peak
          const baseAng = (t - 0.5) * 2.2 + (branchIdx % 2 === 0 ? 0 : Math.PI);

          const denom = 1 + Math.sin(baseAng) * Math.sin(baseAng);
          const scale = 1.92;
          const tx = (scale * Math.cos(baseAng)) / denom;
          const ty = (scale * Math.sin(baseAng) * Math.cos(baseAng)) / denom;
          const tz = 0.58 * Math.sin(baseAng);

          const signY = branchIdx < 2 ? 1 : -1;
          const signZ = branchIdx % 2 === 0 ? 1 : -1;
          px = tx * (1 + 0.12 * arcSpan);
          py = ty + signY * 0.62 * arcSpan;
          pz = tz + signZ * 0.55 * arcSpan;
          alpha = 0.3 + 0.7 * arcSpan;
        }

        applyRot(this.rotMat, px, py, pz, outPos, idx * 3);
        outAlpha[idx] = alpha;
      },
    },
  ];

  return shapes;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute float aAlphaA;
  attribute float aAlphaB;
  attribute vec4 aSeeds;

  uniform float uMorph;
  uniform float uStagger;
  uniform float uArcAmp;
  uniform float uTime;
  uniform float uSize;
  uniform float uDotHalo;
  uniform float uAspect;
  uniform float uDrag;
  uniform float uFluidStrength;
  uniform float uFluidMax;
  uniform float uFluidJitter;
  uniform float uFluidJitterSpeed;
  uniform sampler2D uFluidTex;
  uniform mat4 uVpMatrix;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vFluidEnergy;
  varying float vViewZ;

  void main() {
    vUv = uv;

    float x = aSeeds.x;
    float f = aSeeds.y;
    float h = aSeeds.z;

    float K = (f * 0.4 + x * 0.6) * uStagger;
    float rawM = clamp(uMorph * (uStagger + 1.0) - K, 0.0, 1.0);
    float n = rawM * rawM * (3.0 - 2.0 * rawM);

    float N = x * 6.2831853 + n * 3.0;
    float W = f * 3.14159265 + n * 2.0;
    vec3 arc = vec3(
      cos(N) * sin(W),
      cos(W),
      sin(N) * sin(W)
    ) * uArcAmp * sin(n * 3.14159265) * (h * 0.5 + 0.5);

    vec3 worldPos = mix(aPosA, aPosB, n) + arc;
    float shadeAlpha = mix(aAlphaA, aAlphaB, n);

    vec4 clip = uVpMatrix * vec4(worldPos, 1.0);
    vec2 screenUv = (clip.xy / max(clip.w, 0.0001)) * 0.5 + 0.5;
    vec2 fluidVel = texture2D(uFluidTex, clamp(screenUv, 0.0, 1.0)).xy;

    float dragBoost = uDrag * 2.2 + 1.0;
    vec2 at = fluidVel * uFluidStrength * dragBoost;
    float ut = uFluidMax * dragBoost;
    float lenAt = length(at);
    float pt = min(lenAt, ut);
    vec2 Lt = at * min(ut / max(lenAt, 1e-5), 1.0);

    float mt = x * 6.2831853 + uTime * ((f - 0.5) * uFluidJitterSpeed);
    vec2 ft = mix(Lt, vec2(cos(mt), sin(mt)) * pt, uFluidJitter);

    worldPos.xy += ft;
    vFluidEnergy = clamp(smoothstep(0.03, max(uFluidMax, 0.05), pt), 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
    vViewZ = -mvPosition.z;

    float spriteScale = uSize * 0.018 * (uDotHalo + 1.0);
    mvPosition.xy += position.xy * spriteScale;

    vAlpha = shadeAlpha;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uSharp;
  uniform float uDotHalo;
  uniform float uDotHaloPow;
  uniform float uDotGlow;
  uniform float uBaseAlpha;
  uniform float uDepthNear;
  uniform float uDepthFar;
  uniform float uDepthFloor;
  uniform vec3 uBaseColor;
  uniform vec3 uFluidColor;
  uniform float uFluidTint;
  uniform float uFluidCurve;
  uniform float uFluidGlow;
  uniform float uIsLight;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vFluidEnergy;
  varying float vViewZ;

  void main() {
    float c = length(vUv * 2.0 - 1.0);
    if (c > 1.0) discard;

    float core = 1.0 - smoothstep(uSharp, 1.0, c * (uDotHalo + 1.0));
    float halo = pow(max(1.0 - c, 0.0), max(uDotHaloPow, 0.001)) * uDotGlow;
    float depthFactor = mix(1.0, uDepthFloor, smoothstep(uDepthNear, uDepthFar, vViewZ));
    float fluidE = pow(max(vFluidEnergy, 0.0), max(uFluidCurve, 0.001));

    float b = clamp((core + halo * (1.0 - uIsLight * 0.35)) * uBaseAlpha * depthFactor * vAlpha * (fluidE * uFluidGlow + 1.0), 0.0, 1.0);
    float tintMix = clamp(fluidE * uFluidTint + mix(0.28, 0.58, uIsLight), 0.0, 1.0);
    vec3 col = mix(uBaseColor, uFluidColor, tintMix);

    // Dark mode uses AdditiveBlending (pre-multiplied by brightness);
    // Light mode uses NormalBlending with crisp dark/saturated ink tones.
    vec3 finalRgb = mix(col * b, col, uIsLight);
    gl_FragColor = vec4(finalRgb, b);
  }
`;

const AMBIENT_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aGalPos;
  attribute float aGalScale;
  attribute float aGalSeed;

  uniform mat4 uGalMat;
  uniform mat4 uVpCam;
  uniform sampler2D uFluidTex;
  uniform float uTime;
  uniform float uGalSize;
  uniform float uGalOpacity;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vUv = uv;
    vSeed = aGalSeed;
    vec3 worldPos = (uGalMat * vec4(aGalPos, 1.0)).xyz;
    vec4 clip = uVpCam * vec4(worldPos, 1.0);
    vec2 screenUv = (clip.xy / max(clip.w, 0.0001)) * 0.5 + 0.5;
    float fluidSpeed = clamp(length(texture2D(uFluidTex, clamp(screenUv, 0.0, 1.0)).xy) * 8.5, 0.0, 1.0);
    float reveal = mix(0.24, 0.85, fluidSpeed);
    float twinkle = sin(uTime * 2.0 + aGalSeed * 6.2831853) * 0.35 + 0.65;

    vAlpha = uGalOpacity * twinkle * reveal;

    vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
    mvPosition.xy += position.xy * (uGalSize * aGalScale);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const AMBIENT_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAmbColorA;
  uniform vec3 uAmbColorB;
  uniform float uIsLight;

  varying vec2 vUv;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    float m = length(vUv * 2.0 - 1.0);
    if (m > 1.0) discard;
    float x = clamp(pow(1.0 - smoothstep(0.0, 1.0, m), 1.8) * vAlpha, 0.0, 1.0);
    vec3 col = mix(uAmbColorA, uAmbColorB, vSeed);
    vec3 finalRgb = mix(col * x, col, uIsLight);
    gl_FragColor = vec4(finalRgb, x);
  }
`;

import { useIsPreview, useIsPreviewActive } from "@/lib/preview-context";

type SkillsParticlesProps = {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  className?: string;
};

export function SkillsParticles({
  activeIndex,
  onSelectIndex,
  className = "",
}: SkillsParticlesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const isPreview = useIsPreview();
  const isPreviewActive = useIsPreviewActive();
  const isPreviewActiveRef = useRef(isPreviewActive);
  isPreviewActiveRef.current = isPreviewActive;

  const morphToRef = useRef<((targetIdx: number) => void) | null>(null);
  const onSelectRef = useRef(onSelectIndex);
  onSelectRef.current = onSelectIndex;

  useEffect(() => {
    morphToRef.current?.(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const getTheme = (): Theme =>
      document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

    let currentTheme: Theme = getTheme();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(
      isPreview ? 0.5 : Math.min(window.devicePixelRatio || 1, 1.5)
    );

    const shapes = createOriginalShapes();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(shapes[0].pose.fov, 1, 0.1, 40);
    const group = new THREE.Group();
    scene.add(group);

    // 2D Eulerian Fluid Velocity Buffers (`FLUID_SIZE x FLUID_SIZE`)
    const fluidCount = FLUID_SIZE * FLUID_SIZE;
    const velFront = new Float32Array(fluidCount * 2);
    const velBack = new Float32Array(fluidCount * 2);
    const fluidTexData = new Float32Array(fluidCount * 4);
    const fluidTex = new THREE.DataTexture(
      fluidTexData,
      FLUID_SIZE,
      FLUID_SIZE,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    fluidTex.minFilter = THREE.LinearFilter;
    fluidTex.magFilter = THREE.LinearFilter;
    fluidTex.needsUpdate = true;

    const sampleFluid = (
      buf: Float32Array,
      u: number,
      v: number,
      out: [number, number]
    ) => {
      const x = clamp01(u) * (FLUID_SIZE - 1);
      const y = clamp01(v) * (FLUID_SIZE - 1);
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const x1 = Math.min(x0 + 1, FLUID_SIZE - 1);
      const y1 = Math.min(y0 + 1, FLUID_SIZE - 1);
      const tx = x - x0;
      const ty = y - y0;

      const i00 = (y0 * FLUID_SIZE + x0) * 2;
      const i10 = (y0 * FLUID_SIZE + x1) * 2;
      const i01 = (y1 * FLUID_SIZE + x0) * 2;
      const i11 = (y1 * FLUID_SIZE + x1) * 2;

      const vx0 = buf[i00] + (buf[i10] - buf[i00]) * tx;
      const vx1 = buf[i01] + (buf[i11] - buf[i01]) * tx;
      const vy0 = buf[i00 + 1] + (buf[i10 + 1] - buf[i00 + 1]) * tx;
      const vy1 = buf[i01 + 1] + (buf[i11 + 1] - buf[i01 + 1]) * tx;

      out[0] = vx0 + (vx1 - vx0) * ty;
      out[1] = vy0 + (vy1 - vy0) * ty;
    };

    // Instanced Particle Geometry
    const baseQuad = new THREE.PlaneGeometry(1, 1);
    const instGeo = new THREE.InstancedBufferGeometry();
    instGeo.index = baseQuad.index;
    instGeo.attributes.position = baseQuad.attributes.position;
    instGeo.attributes.uv = baseQuad.attributes.uv;
    instGeo.instanceCount = PARTICLE_COUNT;

    const posABuf = new Float32Array(PARTICLE_COUNT * 3);
    const posBBuf = new Float32Array(PARTICLE_COUNT * 3);
    const alphaABuf = new Float32Array(PARTICLE_COUNT);
    const alphaBBuf = new Float32Array(PARTICLE_COUNT);
    const seedsBuf = new Float32Array(PARTICLE_COUNT * 4);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      seedsBuf[i * 4] = hash(i, 0);
      seedsBuf[i * 4 + 1] = hash(i + PARTICLE_COUNT, 0);
      seedsBuf[i * 4 + 2] = hash(i + PARTICLE_COUNT * 2, 0);
      seedsBuf[i * 4 + 3] = hash(i + PARTICLE_COUNT * 3, 0);
    }

    const attrPosA = new THREE.InstancedBufferAttribute(posABuf, 3);
    const attrPosB = new THREE.InstancedBufferAttribute(posBBuf, 3);
    const attrAlphaA = new THREE.InstancedBufferAttribute(alphaABuf, 1);
    const attrAlphaB = new THREE.InstancedBufferAttribute(alphaBBuf, 1);
    attrPosA.setUsage(THREE.DynamicDrawUsage);
    attrPosB.setUsage(THREE.DynamicDrawUsage);
    attrAlphaA.setUsage(THREE.DynamicDrawUsage);
    attrAlphaB.setUsage(THREE.DynamicDrawUsage);

    instGeo.setAttribute("aPosA", attrPosA);
    instGeo.setAttribute("aPosB", attrPosB);
    instGeo.setAttribute("aAlphaA", attrAlphaA);
    instGeo.setAttribute("aAlphaB", attrAlphaB);
    instGeo.setAttribute("aSeeds", new THREE.InstancedBufferAttribute(seedsBuf, 4));

    const isLightInit = currentTheme === "light" ? 1 : 0;

    const uniforms = {
      uMorph: { value: 0 },
      uStagger: { value: 0.3 },
      uArcAmp: { value: 0.72 },
      uTime: { value: 0 },
      uSize: { value: 0.34 },
      uDotHalo: { value: 3.8 },
      uAspect: { value: 1.0 },
      uDrag: { value: 0 },
      uFluidStrength: { value: 0.68 },
      uFluidMax: { value: 0.17 },
      uFluidJitter: { value: 0.5 },
      uFluidJitterSpeed: { value: 3.0 },
      uFluidTex: { value: fluidTex },
      uVpMatrix: { value: new THREE.Matrix4() },
      uSharp: { value: shapes[0].look.sharp },
      uDotHaloPow: { value: shapes[0].look.rimPow },
      uDotGlow: { value: shapes[0].look.glow },
      uBaseAlpha: { value: shapes[0].look.baseAlpha * 1.55 },
      uDepthNear: { value: 0 },
      uDepthFar: { value: 1 },
      uDepthFloor: { value: shapes[0].look.depthFloor },
      uBaseColor: {
        value: new THREE.Color(isLightInit ? "#131424" : "#f1f5ff"),
      },
      uFluidColor: {
        value: new THREE.Color(
          isLightInit ? shapes[0].look.colorLight : shapes[0].look.colorDark
        ),
      },
      uFluidTint: { value: shapes[0].look.fluidTint },
      uFluidCurve: { value: shapes[0].look.fluidCurve },
      uFluidGlow: { value: shapes[0].look.fluidGlow },
      uIsLight: { value: isLightInit },
    };

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: isLightInit ? THREE.NormalBlending : THREE.AdditiveBlending,
    });

    const particleMesh = new THREE.Mesh(instGeo, particleMat);
    particleMesh.frustumCulled = false;
    group.add(particleMesh);

    // Ambient Constellation Dust Field
    const galGeo = new THREE.InstancedBufferGeometry();
    galGeo.index = baseQuad.index;
    galGeo.attributes.position = baseQuad.attributes.position;
    galGeo.attributes.uv = baseQuad.attributes.uv;
    galGeo.instanceCount = AMBIENT_COUNT;

    const galPos = new Float32Array(AMBIENT_COUNT * 3);
    const galScaleAttr = new Float32Array(AMBIENT_COUNT);
    const galSeed = new Float32Array(AMBIENT_COUNT);
    const galRadius = 1150;
    const branches = 4;
    const spin = -1.45;

    for (let f = 0; f < AMBIENT_COUNT; f++) {
      const h = f * 3;
      const r = Math.pow(hash(f, 21), 0.55) * galRadius;
      const u = ((f % branches) / branches) * TWO_PI;
      const k = r * spin;
      const randOffset = (s: number) =>
        Math.pow(hash(f, s), 3) * (hash(f, s + 10) < 0.5 ? 1 : -1) * 1.45 * r;
      galPos[h] = Math.cos(u + k) * r + randOffset(22);
      galPos[h + 1] = randOffset(23) * 0.5;
      galPos[h + 2] = Math.sin(u + k) * r + randOffset(24);
      galScaleAttr[f] = 0.4 + hash(f, 25) * 0.85;
      galSeed[f] = hash(f, 26);
    }

    galGeo.setAttribute("aGalPos", new THREE.InstancedBufferAttribute(galPos, 3));
    galGeo.setAttribute("aGalScale", new THREE.InstancedBufferAttribute(galScaleAttr, 1));
    galGeo.setAttribute("aGalSeed", new THREE.InstancedBufferAttribute(galSeed, 1));

    const galUniforms = {
      uGalMat: { value: new THREE.Matrix4() },
      uVpCam: { value: new THREE.Matrix4() },
      uFluidTex: { value: fluidTex },
      uTime: { value: 0 },
      uGalSize: { value: 0.022 },
      uGalOpacity: { value: isLightInit ? 0.35 : 0.62 },
      uAmbColorA: {
        value: new THREE.Color(isLightInit ? "#312e81" : "#d6d8ff"),
      },
      uAmbColorB: {
        value: new THREE.Color(isLightInit ? "#64748b" : "#52527a"),
      },
      uIsLight: { value: isLightInit },
    };

    const galMat = new THREE.ShaderMaterial({
      vertexShader: AMBIENT_VERTEX_SHADER,
      fragmentShader: AMBIENT_FRAGMENT_SHADER,
      uniforms: galUniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: isLightInit ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    const galaxyMesh = new THREE.Mesh(galGeo, galMat);
    galaxyMesh.frustumCulled = false;
    galaxyMesh.renderOrder = -1;
    scene.add(galaxyMesh);

    // Theme Inversion Sync (handles both CustomEvent and HTML data-theme attribute mutations)
    const applyThemePalette = (nextTheme: Theme) => {
      currentTheme = nextTheme;
      const isLight = nextTheme === "light";
      const targetLightVal = isLight ? 1 : 0;

      particleMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      particleMat.needsUpdate = true;
      galMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      galMat.needsUpdate = true;

      gsap.to(uniforms.uIsLight, { value: targetLightVal, duration: 0.45, ease: "power2.out" });
      gsap.to(galUniforms.uIsLight, { value: targetLightVal, duration: 0.45, ease: "power2.out" });
      galUniforms.uGalOpacity.value = isLight ? 0.36 : 0.62;

      uniforms.uBaseColor.value.set(isLight ? "#131424" : "#f1f5ff");
      galUniforms.uAmbColorA.value.set(isLight ? "#3730a3" : "#d6d8ff");
      galUniforms.uAmbColorB.value.set(isLight ? "#64748b" : "#52527a");
    };

    const onThemeEvent = (e: Event) => {
      const detail = (e as CustomEvent<Theme>).detail;
      if (detail === "light" || detail === "dark") {
        applyThemePalette(detail);
      } else {
        applyThemePalette(getTheme());
      }
    };

    const themeMo = new MutationObserver(() => {
      const t = getTheme();
      if (t !== currentTheme) applyThemePalette(t);
    });
    themeMo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener(THEME_CHANGE_EVENT, onThemeEvent);

    // State & Morphing controller
    let currentIdx = activeIndex;
    let shapeAIdx = activeIndex;
    let shapeBIdx = activeIndex;
    let morphTl: gsap.core.Tween | null = null;
    let isMorphingTween = false;
    let settling = false;
    let holdTimer = 0;
    const HOLD_DURATION = isPreview ? 2.6 : 8.0;
    const MORPH_DURATION = 2.2;

    const startMorphTo = (targetIdx: number, startProgress = 0) => {
      const clamped = ((targetIdx % shapes.length) + shapes.length) % shapes.length;
      if (clamped === shapeAIdx && shapeBIdx === shapeAIdx && uniforms.uMorph.value === 0 && startProgress === 0) {
        return;
      }
      morphTl?.kill();

      if (uniforms.uMorph.value > 0.15 && shapeBIdx !== shapeAIdx && shapeBIdx !== clamped) {
        shapeAIdx = shapeBIdx;
        currentIdx = shapeAIdx;
      }

      shapeBIdx = clamped;
      settling = false;
      holdTimer = 0;

      if (startProgress >= 0.995) {
        currentIdx = clamped;
        shapeAIdx = clamped;
        shapeBIdx = clamped;
        isMorphingTween = false;
        uniforms.uMorph.value = 0;
        return;
      }

      isMorphingTween = true;
      uniforms.uMorph.value = startProgress;
      morphTl = gsap.to(uniforms.uMorph, {
        value: 1,
        duration: Math.max(0.25, MORPH_DURATION * (1 - startProgress)),
        ease: "power2.out",
        onComplete: () => {
          currentIdx = clamped;
          shapeAIdx = clamped;
          shapeBIdx = clamped;
          isMorphingTween = false;
          uniforms.uMorph.value = 0;
          holdTimer = 0;
        },
      });
    };

    morphToRef.current = (targetIdx: number) => {
      const clamped = ((targetIdx % shapes.length) + shapes.length) % shapes.length;
      if (clamped === shapeBIdx && !settling) {
        return;
      }
      startMorphTo(clamped, settling && clamped === shapeBIdx ? uniforms.uMorph.value : 0);
    };

    // Pointer & Fluid tracking + Drag-to-Morph
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, has: false };
    const look = { x: 0.5, y: 0.5 };
    const drag = {
      on: false,
      pull: 0,
      prevPull: 0,
      eased: 0,
      startX: 0,
      lastX: 0,
      target: -1,
      pointerId: 0,
    };

    const cursorEl = cursorRef.current;
    const cursorX = cursorEl
      ? gsap.quickTo(cursorEl, "x", { duration: 0.28, ease: "power3" })
      : null;
    const cursorY = cursorEl
      ? gsap.quickTo(cursorEl, "y", { duration: 0.28, ease: "power3" })
      : null;

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inside || drag.on) {
        pointer.tx = clamp01((e.clientX - rect.left) / rect.width);
        pointer.ty = clamp01(1 - (e.clientY - rect.top) / rect.height);
        pointer.has = true;
      } else {
        pointer.has = false;
      }

      if (cursorEl && cursorX && cursorY) {
        const overInteractive = (e.target as HTMLElement | null)?.closest(
          "button, a, [data-interactive]"
        );
        if (inside && !overInteractive && e.pointerType === "mouse") {
          const cx = e.clientX - rect.left;
          const cy = e.clientY - rect.top;
          if (!cursorEl.hasAttribute("data-show")) {
            gsap.set(cursorEl, { x: cx, y: cy });
            cursorEl.setAttribute("data-show", "");
          }
          cursorX(cx);
          cursorY(cy);
        } else {
          cursorEl.removeAttribute("data-show");
        }
      }

      if (drag.on) {
        const totalDxPx = e.clientX - drag.startX;
        if (drag.target < 0 && Math.abs(totalDxPx) < 6) {
          drag.lastX = e.clientX;
          return;
        }
        const dx = (e.clientX - drag.lastX) / (rect.width * 0.45);
        drag.lastX = e.clientX;
        if (dx !== 0) {
          const resistance =
            drag.pull === 0 || Math.sign(dx) === Math.sign(drag.pull)
              ? 1 - 0.35 * Math.min(Math.abs(drag.pull), 1)
              : 1 / 1.9;
          drag.pull = gsap.utils.clamp(-1, 1, drag.pull + dx * resistance);
          const nextTarget = (currentIdx + 1) % shapes.length;
          if (nextTarget !== drag.target) {
            morphTl?.kill();
            isMorphingTween = false;
            drag.target = nextTarget;
            shapeAIdx = currentIdx;
            shapeBIdx = nextTarget;
          }
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest("button, a, [data-interactive]")) return;

      // If a morph to shapeBIdx is currently in flight (or visually settled while
      // its tail ease is finishing), commit shapeBIdx as the active shape so
      // clicking to drag never snaps back to the previous model.
      if (!settling && shapeBIdx !== shapeAIdx) {
        morphTl?.kill();
        isMorphingTween = false;
        currentIdx = shapeBIdx;
        shapeAIdx = shapeBIdx;
        uniforms.uMorph.value = 0;
      } else if (settling) {
        morphTl?.kill();
        isMorphingTween = false;
        settling = false;
        shapeBIdx = currentIdx;
        shapeAIdx = currentIdx;
        uniforms.uMorph.value = 0;
      }

      drag.on = true;
      drag.pull = 0;
      drag.prevPull = 0;
      drag.eased = 0;
      drag.target = -1;
      drag.startX = e.clientX;
      drag.lastX = e.clientX;
      drag.pointerId = e.pointerId;
      container.setAttribute("data-dragging", "");
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!drag.on) return;
      drag.on = false;
      container.removeAttribute("data-dragging");
      try {
        canvas.releasePointerCapture(e.pointerId ?? drag.pointerId);
      } catch {}
      holdTimer = 0;

      if (drag.target >= 0) {
        if (Math.abs(drag.pull) >= 0.25) {
          startMorphTo(drag.target, drag.eased);
          playMorphSound(drag.target);
          onSelectRef.current(drag.target);
        } else {
          settling = true;
          isMorphingTween = false;
          morphTl = gsap.to(uniforms.uMorph, {
            value: 0,
            duration: Math.max(0.3, 0.8 * drag.eased),
            ease: "power2.out",
            onComplete: () => {
              settling = false;
              shapeBIdx = shapeAIdx;
            },
          });
        }
        drag.target = -1;
      }
      drag.pull = 0;
      drag.prevPull = 0;
    };

    let camPull = 1;
    let stageOffsetX = 0;
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uAspect.value = w / h;
      // Slightly higher camPull pulls the camera back ~12-14% so the 3D sculpture
      // sits comfortably inside the viewport without clipping at top/bottom
      camPull = Math.max(0.96, 1.32 / Math.min(w / h, 1.65));
      stageOffsetX = w >= 1280 ? -0.95 : w >= 1024 ? -0.82 : w >= 768 ? -0.45 : 0;
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    if (!isPreview) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      canvas.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let galaxySpinY = 0;
    let fluidEnergy = 0;
    const sampledVel: [number, number] = [0, 0];
    const colorA = new THREE.Color();
    const colorB = new THREE.Color();
    const galPosVec = new THREE.Vector3();
    const galQuat = new THREE.Quaternion();
    const galEuler = new THREE.Euler();
    const galScale = new THREE.Vector3();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisible || (isPreview && !isPreviewActiveRef.current)) {
        lastTime = now;
        return;
      }

      const dt = Math.max(Math.min((now - lastTime) / 1000, 0.05), 0.001);
      lastTime = now;
      const audio = getAudioEnergy();
      elapsed += dt * (1 + audio.overall * 0.65);
      uniforms.uTime.value = elapsed;
      galUniforms.uTime.value = elapsed;

      // Auto-advance when idle
      if (!drag.on && !isMorphingTween && !settling && !pointer.has) {
        holdTimer += dt;
        if (holdTimer >= HOLD_DURATION) {
          holdTimer = 0;
          const nextIdx = (currentIdx + 1) % shapes.length;
          startMorphTo(nextIdx, 0);
          onSelectRef.current(nextIdx);
        }
      }

      // Drag physics update
      const dragVel = drag.on
        ? Math.min(1, (Math.abs(drag.pull - drag.prevPull) / dt) * 0.5)
        : 0;
      drag.prevPull = drag.pull;
      uniforms.uDrag.value +=
        (dragVel - uniforms.uDrag.value) *
        (dragVel > uniforms.uDrag.value ? 0.15 : 0.06);

      if (drag.on && drag.target >= 0) {
        drag.eased += (Math.min(Math.abs(drag.pull), 1) - drag.eased) * 0.12;
        uniforms.uMorph.value = drag.eased;
      }

      // Pointer & Fluid Simulation Step (auto-sleeps when pointer is idle and velocity has decayed)
      const prevPx = pointer.x;
      const prevPy = pointer.y;
      pointer.x += (pointer.tx - pointer.x) * 0.255;
      pointer.y += (pointer.ty - pointer.y) * 0.255;
      let vx = (pointer.x - prevPx) / dt;
      let vy = (pointer.y - prevPy) / dt;
      const vLen = Math.hypot(vx, vy);
      if (vLen > 4) {
        vx = (vx / vLen) * 4;
        vy = (vy / vLen) * 4;
      }

      const hasPointerImpulse = vLen > 0.0015;
      if (hasPointerImpulse || fluidEnergy > 0.0004) {
        // 1. Advect fluid
        for (let y = 0; y < FLUID_SIZE; y++) {
          const v = (y + 0.5) / FLUID_SIZE;
          for (let x = 0; x < FLUID_SIZE; x++) {
            const u = (x + 0.5) / FLUID_SIZE;
            const idx2 = (y * FLUID_SIZE + x) * 2;
            const backU = u - velFront[idx2] * dt;
            const backV = v - velFront[idx2 + 1] * dt;
            sampleFluid(velFront, backU, backV, sampledVel);
            velBack[idx2] = sampledVel[0] * 0.94;
            velBack[idx2 + 1] = sampledVel[1] * 0.94;
          }
        }

        // 2. Splat pointer velocity
        const invRadSq = -1 / (0.058 * 0.058);
        const force = 104 * (uniforms.uDrag.value * 1.2 + 1) * dt;
        const aspect = uniforms.uAspect.value;
        let maxSq = 0;
        for (let y = 0; y < FLUID_SIZE; y++) {
          const dy = (y + 0.5) / FLUID_SIZE - pointer.y;
          const dy2 = dy * dy;
          for (let x = 0; x < FLUID_SIZE; x++) {
            const idx2 = (y * FLUID_SIZE + x) * 2;
            let splat = 0;
            if (hasPointerImpulse) {
              const dx = ((x + 0.5) / FLUID_SIZE - pointer.x) * aspect;
              const d2 = dx * dx + dy2;
              if (d2 < 0.025) {
                splat = Math.exp(d2 * invRadSq) * force;
              }
            }
            const fx = velBack[idx2] + vx * splat;
            const fy = velBack[idx2 + 1] + vy * splat;
            velFront[idx2] = fx;
            velFront[idx2 + 1] = fy;
            const magSq = fx * fx + fy * fy;
            if (magSq > maxSq) maxSq = magSq;

            const idx4 = (y * FLUID_SIZE + x) * 4;
            fluidTexData[idx4] = fx;
            fluidTexData[idx4 + 1] = fy;
          }
        }
        fluidEnergy = maxSq;
        fluidTex.needsUpdate = true;
      }

      // Update active shape lattices (Shape A and Shape B)
      const sA = shapes[shapeAIdx];
      const sB = shapes[shapeBIdx];
      const flowA = elapsed * sA.flowRate + sA.flow0;
      const flowB = elapsed * sB.flowRate + sB.flow0;
      const isMorphing = shapeAIdx !== shapeBIdx || uniforms.uMorph.value > 0;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        sA.evalParticle(i, flowA, posABuf, alphaABuf);
        if (isMorphing) {
          sB.evalParticle(i, flowB, posBBuf, alphaBBuf);
        }
      }
      attrPosA.needsUpdate = true;
      attrAlphaA.needsUpdate = true;
      if (isMorphing) {
        attrPosB.needsUpdate = true;
        attrAlphaB.needsUpdate = true;
      }

      // Camera & Look interpolation
      look.x += ((pointer.has ? pointer.tx : 0.5) - look.x) * 0.04;
      look.y += ((pointer.has ? pointer.ty : 0.5) - look.y) * 0.04;

      const m = uniforms.uMorph.value;
      const lerp = (a: number, b: number) => a + (b - a) * m;
      const posX = lerp(sA.pose.posX, sB.pose.posX) + stageOffsetX;
      const posY = lerp(sA.pose.posY, sB.pose.posY);
      const camZ = lerp(sA.pose.camZ, sB.pose.camZ) * camPull;

      camera.fov = lerp(sA.pose.fov, sB.pose.fov);
      camera.position.set(posX, posY, camZ);
      camera.lookAt(posX, posY, 0);
      camera.updateProjectionMatrix();

      group.rotation.x = (0.5 - look.y) * 2 * 0.36;
      group.rotation.y = (look.x - 0.5) * 2 * 0.28;
      group.rotation.z = (look.x - 0.5) * 2 * -0.04;
      group.scale.setScalar(1 + audio.bass * 0.055);

      const rad = lerp(sA.radius, sB.radius);
      uniforms.uSharp.value = lerp(sA.look.sharp, sB.look.sharp);
      uniforms.uDotGlow.value =
        lerp(sA.look.glow, sB.look.glow) * (1 + audio.bass * 0.45);
      uniforms.uDotHaloPow.value = lerp(sA.look.rimPow, sB.look.rimPow);
      uniforms.uBaseAlpha.value =
        lerp(sA.look.baseAlpha, sB.look.baseAlpha) *
        1.55 *
        (1 + audio.bass * 0.25);
      uniforms.uDepthFloor.value = lerp(sA.look.depthFloor, sB.look.depthFloor);
      uniforms.uDepthNear.value =
        camZ - lerp(sA.look.depthNear, sB.look.depthNear) * rad;
      uniforms.uDepthFar.value =
        camZ + lerp(sA.look.depthFar, sB.look.depthFar) * rad;
      uniforms.uFluidTint.value = lerp(sA.look.fluidTint, sB.look.fluidTint);
      uniforms.uFluidCurve.value = lerp(sA.look.fluidCurve, sB.look.fluidCurve);
      uniforms.uFluidGlow.value = lerp(sA.look.fluidGlow, sB.look.fluidGlow);

      const isLight = currentTheme === "light";
      colorA.set(isLight ? sA.look.colorLight : sA.look.colorDark);
      colorB.set(isLight ? sB.look.colorLight : sB.look.colorDark);
      uniforms.uFluidColor.value.copy(colorA).lerp(colorB, m);

      camera.updateMatrixWorld();
      group.updateMatrixWorld();
      uniforms.uVpMatrix.value
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(group.matrixWorld);

      // Update ambient constellation field transform
      galaxySpinY += dt * 0.014;
      const distZ = camera.position.z - -1.5;
      const scaleFactor =
        (6.05 * Math.tan((50 * Math.PI) / 360)) /
        Math.max(distZ * Math.tan((camera.fov * Math.PI) / 360), 0.001);
      galPosVec.set(camera.position.x, camera.position.y, -1.5);
      galQuat.setFromEuler(galEuler.set(-1.1, galaxySpinY, 0, "XYZ"));
      galScale.setScalar(0.0028 * 1.27 * scaleFactor);
      galUniforms.uGalMat.value.compose(galPosVec, galQuat, galScale);
      galUniforms.uVpCam.value.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse
      );

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      morphTl?.kill();
      ro.disconnect();
      io.disconnect();
      themeMo.disconnect();
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeEvent);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      baseQuad.dispose();
      instGeo.dispose();
      particleMat.dispose();
      galGeo.dispose();
      galMat.dispose();
      fluidTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Interactive Drag Follower Pill */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-30 -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/15 bg-background/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/90 opacity-0 shadow-sm backdrop-blur-md transition-opacity duration-200 data-[show]:opacity-100"
      >
        &lt; drag to morph &gt;
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playClickPop } from "@/lib/audio";
import { THEME_CHANGE_EVENT, type Theme } from "@/lib/theme";

/**
 * The hero name, drawn as a field of pixel particles that sit exactly where
 * the (invisible, still-in-the-DOM) <h1> lays out. The pointer pushes them
 * around, a click sends a shockwave, and they spring back into the letters.
 *
 * "Break my name" turns it into a 15-second mini-game: every blast that
 * knocks a particle hard enough breaks it off the name (it falls away under
 * gravity instead of springing back), and the score is how much of the
 * name you destroyed. When time runs out everything flies home again.
 *
 * Plain Canvas 2D, no WebGL: ~2-4k particles drawn as square "pixels" (a
 * nod to the pixel-art games on this site). Rendering pauses while the
 * hero is off-screen or the tab is hidden, and the whole thing is skipped
 * for prefers-reduced-motion, where the normal text <h1> shows instead.
 */

const GAME_SECONDS = 15;

// Ink-coloured pixels (the page's own foreground), with the accent kept for
// energy: a few resting "sparks", anything moving fast, and broken pixels.
// No rainbow gradient: the name should read as type, not as a gradient demo.
const PALETTE: Record<Theme, { ink: string; dim: string; accent: string }> = {
  dark: { ink: "#f2f2f0", dim: "#b9b9c4", accent: "#ffb547" },
  light: { ink: "#101014", dim: "#3a3a46", accent: "#c2610f" },
};

type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hx: number;
  hy: number;
  s: number;
  c: number; // 0 ink, 1 dim ink, 2 accent spark
  broken: boolean;
  phase: number;
};

export type GameState =
  | { mode: "idle" }
  | { mode: "playing"; timeLeft: number; score: number }
  | { mode: "over"; score: number };

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(hex: string, a: number) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

export function NameParticles({
  targetRef,
  text,
  onActiveChange,
  onGameChange,
  gameRef,
}: {
  /** The real <h1>: particles are laid out on top of its box, in its font. */
  targetRef: React.RefObject<HTMLElement | null>;
  text: string;
  /** Fires once the canvas is running (the h1 can then go invisible). */
  onActiveChange: (active: boolean) => void;
  onGameChange: (state: GameState) => void;
  /** Lets the hero start a game from its own button. */
  gameRef: React.RefObject<{ start: () => void } | null>;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [crosshair, setCrosshair] = useState(false);
  const onGameChangeRef = useRef(onGameChange);
  useEffect(() => {
    onGameChangeRef.current = onGameChange;
  }, [onGameChange]);

  const emitGame = useCallback((s: GameState) => onGameChangeRef.current(s), []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const target = targetRef.current;
    if (!wrap || !target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
    wrap.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      wrap.removeChild(canvas);
      return;
    }

    let W = 0;
    let H = 0;
    let dpr = 1;
    let particles: P[] = [];
    let dust: { x: number; y: number; v: number; s: number; a: number }[] = [];
    let colors = [PALETTE.dark.ink, PALETTE.dark.dim, PALETTE.dark.accent];
    let dustColor = "rgba(255,255,255,";
    let raf = 0;
    let visible = true;
    let disposed = false;

    const pointer = { x: -9999, y: -9999, inside: false };
    // Game state (kept out of React so the 60fps loop never re-renders).
    let playing = false;
    let gameEnd = 0;
    let lastHudSecond = -1;
    let lastHudScore = -1;

    const readTheme = (): Theme =>
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const applyTheme = (t: Theme) => {
      colors = [PALETTE[t].ink, rgba(PALETTE[t].dim, 0.9), PALETTE[t].accent];
      dustColor = t === "light" ? "rgba(20,20,40," : "rgba(255,255,255,";
    };
    applyTheme(readTheme());

    function sample(): { x: number; y: number }[] {
      const rect = target!.getBoundingClientRect();
      const wrapRect = wrap!.getBoundingClientRect();
      const cs = getComputedStyle(target!);
      const fontSize = parseFloat(cs.fontSize);
      const off = document.createElement("canvas");
      off.width = Math.ceil(W);
      off.height = Math.ceil(H);
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.fillStyle = "#fff";
      o.font = `${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
      const ls = parseFloat(cs.letterSpacing);
      if ("letterSpacing" in o && !Number.isNaN(ls)) {
        (o as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ls}px`;
      }
      o.textAlign = "center";
      o.textBaseline = "alphabetic";
      const m = o.measureText(text);
      const glyphH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const cx = rect.left - wrapRect.left + rect.width / 2;
      const cy = rect.top - wrapRect.top + rect.height / 2;
      o.fillText(text, cx, cy - glyphH / 2 + m.actualBoundingBoxAscent);

      const step = fontSize > 70 ? 3 : 2;
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const pts: { x: number; y: number }[] = [];
      const x0 = Math.max(0, Math.floor(cx - m.actualBoundingBoxLeft - 4));
      const x1 = Math.min(off.width, Math.ceil(cx + m.actualBoundingBoxRight + 4));
      const y0 = Math.max(0, Math.floor(cy - glyphH));
      const y1 = Math.min(off.height, Math.ceil(cy + glyphH));
      for (let y = y0; y < y1; y += step) {
        for (let x = x0; x < x1; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 140) pts.push({ x, y });
        }
      }
      return pts;
    }

    function build(intro: boolean) {
      const r = wrap!.getBoundingClientRect();
      W = r.width;
      H = r.height;
      // Not laid out yet (e.g. mid page transition): getImageData would throw
      // on a 0-sized canvas. The resize observer calls build again once it has a size.
      if (W < 1 || H < 1) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const pts = sample();
      if (!pts.length) return false;
      const fs = parseFloat(getComputedStyle(target!).fontSize);
      const size = (fs > 70 ? 3 : 2) * 0.82;
      particles = pts.map((p) => {
        const a = Math.random() * Math.PI * 2;
        const d = intro ? Math.max(W, H) * (0.35 + Math.random() * 0.5) : 0;
        return {
          x: p.x + Math.cos(a) * d,
          y: p.y + Math.sin(a) * d,
          vx: 0,
          vy: 0,
          hx: p.x,
          hy: p.y,
          s: size,
          c: Math.random() < 0.03 ? 2 : 0,
          broken: false,
          phase: Math.random() * Math.PI * 2,
        };
      });
      const nDust = Math.round((W * H) / 9000);
      dust = Array.from({ length: nDust }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        v: 0.05 + Math.random() * 0.25,
        s: Math.random() < 0.85 ? 1 : 1.6,
        a: 0.08 + Math.random() * 0.25,
      }));
      return true;
    }

    function blast(x: number, y: number, power: number, radius: number) {
      for (const p of particles) {
        const dx = p.x - x;
        const dy = p.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 > radius * radius) continue;
        const d = Math.sqrt(d2) || 1;
        const f = (1 - d / radius) * power;
        p.vx += (dx / d) * f + (Math.random() - 0.5) * f * 0.4;
        p.vy += (dy / d) * f + (Math.random() - 0.5) * f * 0.4;
        // only the core of a blast breaks pixels, and only some of them,
        // so a full wipe takes sustained clicking, not four lucky shots
        if (playing && !p.broken && f > power * 0.62 && Math.random() < 0.5) {
          p.broken = true;
          p.vy -= 2 + Math.random() * 3;
        }
      }
    }

    function score() {
      if (!particles.length) return 0;
      let b = 0;
      for (const p of particles) if (p.broken) b++;
      return Math.round((b / particles.length) * 100);
    }

    function frame(t: number) {
      raf = 0;
      if (disposed) return;
      ctx!.clearRect(0, 0, W, H);

      // drifting background dust
      for (const d of dust) {
        d.y -= d.v;
        if (d.y < -2) {
          d.y = H + 2;
          d.x = Math.random() * W;
        }
        ctx!.fillStyle = `${dustColor}${d.a})`;
        ctx!.fillRect(d.x, d.y, d.s, d.s);
      }

      const R = 95;
      const time = t / 1000;
      for (const p of particles) {
        if (p.broken) {
          p.vy += 0.35;
          p.vx *= 0.99;
        } else {
          // spring home with a tiny idle shimmer
          const sx = p.hx + Math.sin(time * 1.6 + p.phase) * 0.18;
          const sy = p.hy + Math.cos(time * 1.3 + p.phase) * 0.18;
          p.vx += (sx - p.x) * 0.055;
          p.vy += (sy - p.y) * 0.055;
          if (pointer.inside) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R * R) {
              const d = Math.sqrt(d2) || 1;
              const f = (1 - d / R) * 3.2;
              p.vx += (dx / d) * f;
              p.vy += (dy / d) * f;
            }
          }
          p.vx *= 0.84;
          p.vy *= 0.84;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.broken && p.y > H + 20) continue;
        const fast = p.vx * p.vx + p.vy * p.vy > 9;
        ctx!.fillStyle = p.broken || fast ? colors[2] : colors[p.c];
        ctx!.fillRect(p.x, p.y, p.s, p.s);
      }

      if (playing) {
        const left = Math.max(0, (gameEnd - performance.now()) / 1000);
        const sec = Math.ceil(left);
        const sc = score();
        if (sec !== lastHudSecond || sc !== lastHudScore) {
          lastHudSecond = sec;
          lastHudScore = sc;
          emitGame({ mode: "playing", timeLeft: sec, score: sc });
        }
        if (left <= 0 || sc >= 100) endGame();
      }

      if (visible) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(frame);
    }

    function startGame() {
      // reassemble first so every run starts from a whole name
      for (const p of particles) p.broken = false;
      playing = true;
      gameEnd = performance.now() + GAME_SECONDS * 1000;
      lastHudSecond = -1;
      setCrosshair(true);
      emitGame({ mode: "playing", timeLeft: GAME_SECONDS, score: 0 });
    }

    function endGame() {
      playing = false;
      const final = score();
      setCrosshair(false);
      emitGame({ mode: "over", score: final });
      // everything flies back home
      for (const p of particles) {
        if (p.broken) {
          p.broken = false;
          p.x = Math.random() * W;
          p.y = H + 10 + Math.random() * 60;
          p.vx = 0;
          p.vy = 0;
        }
      }
    }

    gameRef.current = { start: startGame };

    // --- input (on the hero section, so it doesn't block text selection elsewhere) ---
    const section = wrap.parentElement!;
    const toLocal = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("a,button")) return; // let links/buttons behave normally
      const p = toLocal(e);
      blast(p.x, p.y, playing ? 22 : 16, playing ? 80 : 150);
      playClickPop(playing ? 0.8 + Math.random() * 0.4 : 1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!playing || e.code !== "Space") return;
      e.preventDefault();
      blast(pointer.x, pointer.y, 22, 80);
      playClickPop(0.7);
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    section.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);

    const onTheme = (e: Event) => {
      const t = (e as CustomEvent<Theme>).detail ?? readTheme();
      applyTheme(t === "light" ? "light" : "dark");
    };
    window.addEventListener(THEME_CHANGE_EVENT, onTheme);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      if (visible) start();
    });
    io.observe(wrap);
    const onVis = () => {
      visible = document.visibilityState === "visible";
      if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let lastW = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const w = wrap.getBoundingClientRect().width;
        if (Math.abs(w - lastW) < 2) return; // ignore mobile URL-bar height jitter
        lastW = w;
        if (playing) endGame();
        build(false);
      }, 150);
    });

    // Retry for a few frames if the heading has no size yet (a page transition
    // can mount the hero before layout settles); the plain text shows meanwhile.
    let tries = 0;
    const init = () => {
      if (disposed) return;
      if (!build(true)) {
        if (++tries < 60) raf = requestAnimationFrame(init);
        return;
      }
      lastW = W;
      ro.observe(wrap);
      onActiveChange(true);
      start();
    };
    document.fonts.ready.then(init);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      clearTimeout(resizeTimer);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(THEME_CHANGE_EVENT, onTheme);
      document.removeEventListener("visibilitychange", onVis);
      gameRef.current = null;
      if (canvas.parentElement) canvas.parentElement.removeChild(canvas);
      onActiveChange(false);
    };
  }, [targetRef, text, onActiveChange, emitGame, gameRef]);

  return (
    <div
      ref={wrapRef}
      className={`absolute inset-0 ${crosshair ? "cursor-crosshair" : ""}`}
    />
  );
}

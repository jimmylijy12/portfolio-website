"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { ArrowDownIcon, ArrowUpRightIcon } from "@/components/icons";
import { NameParticles, type GameState } from "@/components/name-particles";
import { playClickPop, playHoverTick } from "@/lib/audio";
import { recordScore } from "@/lib/game-score";
import { site } from "@/lib/site";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" as const } },
};

function HeroLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      onPointerEnter={playHoverTick}
      className="text-foreground underline decoration-border decoration-1 underline-offset-[5px] transition-colors hover:decoration-accent"
    >
      {children}
    </Link>
  );
}

function verdict(score: number) {
  if (score >= 90) return "Rage-quit certified.";
  if (score >= 60) return "Okay, that felt personal.";
  if (score >= 25) return "Respectable damage.";
  return "Gentle. Suspiciously gentle.";
}

// See nav.tsx — smooth scrolling is scoped to these in-page hash links
// individually rather than set globally, so it doesn't also apply to
// Next.js's own scroll-to-top on page navigation.
function smoothScrollTo(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });
}

export function Hero({ hasResume = false }: { hasResume?: boolean }) {
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const gameRef = useRef<{ start: () => void } | null>(null);
  const [particlesOn, setParticlesOn] = useState(false);
  const [game, setGame] = useState<GameState>({ mode: "idle" });
  const onActiveChange = useCallback((on: boolean) => setParticlesOn(on), []);

  const playing = game.mode === "playing";

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full touch-pan-y select-none flex-col justify-center overflow-hidden px-6 sm:px-10"
    >
      <NameParticles
        targetRef={h1Ref}
        text={site.name}
        onActiveChange={onActiveChange}
        onGameChange={(state) => {
          if (state.mode === "over") recordScore(state.score);
          setGame(state);
        }}
        gameRef={gameRef}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background" />

      {/* Game HUD */}
      <AnimatePresence>
        {game.mode !== "idle" && (
          <motion.div
            key="hud"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none absolute inset-x-0 top-24 z-20 flex justify-center px-6"
          >
            {game.mode === "playing" ? (
              <div className="flex items-center gap-5 rounded-full border border-border bg-background/70 px-5 py-2 font-mono text-xs uppercase tracking-[0.16em] text-foreground backdrop-blur-md">
                <span>
                  <span className="text-muted">Time </span>
                  {String(game.timeLeft).padStart(2, "0")}s
                </span>
                <span className="h-3 w-px bg-border" />
                <span>
                  <span className="text-muted">Destroyed </span>
                  <span className="text-accent">{game.score}%</span>
                </span>
                <span className="hidden text-muted sm:inline">· click or space</span>
              </div>
            ) : (
              <div className="pointer-events-auto flex flex-col items-center gap-3 rounded-2xl border border-border bg-background/80 px-6 py-4 text-center backdrop-blur-md">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
                  You destroyed <span className="text-accent">{game.score}%</span> of my name
                </p>
                <p className="text-lg text-foreground">{verdict(game.score)}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClickPop();
                      gameRef.current?.start();
                    }}
                    className="cursor-pointer rounded-full border border-border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setGame({ mode: "idle" })}
                    className="cursor-pointer rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-foreground"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fades out (and goes inert, so hidden links can't be clicked)
          while the mini-game is running. Left-aligned, editorial layout:
          no eyebrow label, no pill badges, proof written as a sentence. */}
      <div
        inert={playing}
        className="relative z-10 mx-auto w-full max-w-6xl transition-opacity duration-500"
        style={{ opacity: playing ? 0 : 1 }}
      >
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="pointer-events-none flex flex-col items-start text-left"
        >
          {/* The real heading: read by screen readers and search engines, and
              the layout box the particle name is drawn into. It only goes
              invisible once the canvas is actually running. */}
          <h1
            ref={h1Ref}
            className={`-ml-[0.04em] text-[clamp(3.6rem,13vw,9.5rem)] font-medium leading-[0.95] tracking-[-0.04em] text-foreground ${
              particlesOn ? "opacity-0" : ""
            }`}
          >
            {site.name}
          </h1>

          <motion.p
            variants={item}
            className="mt-8 max-w-2xl text-balance text-2xl leading-snug text-foreground sm:text-3xl"
          >
            {site.tagline}
          </motion.p>

          <motion.p
            variants={item}
            className="pointer-events-auto mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            Second-year Computer Science at NUS, Singapore. I&apos;ve shipped{" "}
            <HeroLink href="/projects/platescan">PlateScan</HeroLink>, an AI calorie tracker on the
            App Store with ~100 users; <HeroLink href="/projects/waypoint">Waypoint</HeroLink>, a
            live trip planner for NUS Orbital; and{" "}
            <HeroLink href="/projects/momo-the-curse">Momo</HeroLink>, a horror game you can play in
            your browser. Most recently, I was a product engineer at a pre-seed startup.
          </motion.p>

          <motion.div
            variants={item}
            className="pointer-events-auto mt-10 flex flex-wrap items-center gap-x-7 gap-y-4"
          >
            <a
              href="#projects"
              onClick={(e) => smoothScrollTo(e, "#projects")}
              className="rounded-[10px] bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-85"
            >
              See the work
            </a>
            <a
              href={`mailto:${site.email}`}
              className="group inline-flex items-center gap-1 text-sm font-medium text-foreground"
            >
              <span className="underline decoration-border decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-accent">
                Email me
              </span>
              <ArrowUpRightIcon className="h-3.5 w-3.5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {hasResume && (
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-sm font-medium text-foreground"
              >
                <span className="underline decoration-border decoration-1 underline-offset-[5px] transition-colors group-hover:decoration-accent">
                  Résumé
                </span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 text-muted" />
              </a>
            )}
            {particlesOn && game.mode === "idle" && (
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4, duration: 0.6 }}
                onPointerEnter={playHoverTick}
                onClick={() => {
                  playClickPop();
                  gameRef.current?.start();
                }}
                className="cursor-pointer text-sm text-muted transition-colors hover:text-foreground"
              >
                or try to break my name &rarr;
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      </div>

      <motion.a
        href="#about"
        onClick={(e) => smoothScrollTo(e, "#about")}
        aria-label="Scroll to about section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute bottom-8 z-10 text-muted transition-colors hover:text-foreground"
      >
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="block"
        >
          <ArrowDownIcon className="h-5 w-5" />
        </motion.span>
      </motion.a>
    </section>
  );
}

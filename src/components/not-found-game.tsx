"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { NameParticles, type GameState } from "@/components/name-particles";

/** 404 page: the "404" is made of the same particles as the homepage name. */
export function NotFoundGame() {
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const gameRef = useRef<{ start: () => void } | null>(null);
  const [on, setOn] = useState(false);
  const [game, setGame] = useState<GameState>({ mode: "idle" });

  return (
    <section className="relative flex min-h-[100svh] w-full touch-pan-y select-none flex-col justify-center overflow-hidden px-6 sm:px-10">
      <NameParticles
        targetRef={h1Ref}
        text="404"
        onActiveChange={setOn}
        onGameChange={setGame}
        gameRef={gameRef}
      />
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <h1
          ref={h1Ref}
          className={`-ml-[0.04em] w-fit text-[clamp(6rem,24vw,16rem)] font-medium leading-[0.9] tracking-[-0.04em] text-foreground ${
            on ? "opacity-0" : ""
          }`}
        >
          404
        </h1>
        <p className="mt-8 max-w-lg text-2xl leading-snug text-foreground">
          This page doesn&apos;t exist.
        </p>
        <p className="mt-3 max-w-lg text-muted">
          {game.mode === "playing"
            ? `${Math.ceil(game.timeLeft)}s left · ${game.score}% destroyed`
            : game.mode === "over"
              ? `You destroyed ${game.score}% of a page that wasn't there.`
              : "While you're here, click the numbers. They break."}
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link
            href="/"
            className="rounded-[10px] bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-85"
          >
            Back home
          </Link>
          {on && game.mode !== "playing" && (
            <button
              type="button"
              onClick={() => gameRef.current?.start()}
              className="cursor-pointer text-sm text-muted transition-colors hover:text-foreground"
            >
              {game.mode === "over" ? "Again →" : "Start a 15-second round →"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

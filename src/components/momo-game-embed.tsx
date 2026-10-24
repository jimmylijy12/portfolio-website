"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { playClickPop, playHoverTick, playToggleSound } from "@/lib/audio";

const CONTROLS = [
  { keys: ["W", "A", "S", "D"], label: "Move" },
  { keys: ["Shift"], label: "Sprint" },
  { keys: ["E"], label: "Interact / Hide" },
  { keys: ["F"], label: "Flashlight" },
  { keys: ["Q"], label: "SkillCheck" },
  { keys: ["P"], label: "Pause" },
];

export function MomoGameEmbed() {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLaunched, setIsLaunched] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  function launchGame() {
    playClickPop(1.1);
    setIsLaunched(true);
    setIsMuted(false);
  }

  function stopGame() {
    playToggleSound(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setIsLaunched(false);
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    playToggleSound(!next);
    iframeRef.current?.contentWindow?.postMessage(
      { type: "momo-audio", muted: next },
      "*"
    );
    iframeRef.current?.contentWindow?.postMessage({ type: "momo-focus" }, "*");
  }

  function toggleFullscreen() {
    playClickPop();
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
    iframeRef.current?.contentWindow?.postMessage({ type: "momo-focus" }, "*");
  }

  return (
    <div className="mt-10 flex flex-col gap-3">
      {/* 16:9 Viewport */}
      <div
        ref={containerRef}
        className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-background-raised"
      >
        {isLaunched ? (
          <>
            <iframe
              ref={iframeRef}
              src="/games/momo/index.html"
              title="Momo: The Curse"
              allow="autoplay; fullscreen; gamepad"
              onLoad={() => {
                iframeRef.current?.contentWindow?.postMessage(
                  { type: "momo-focus" },
                  "*"
                );
              }}
              className="h-full w-full border-0 bg-black"
            />

            {/* Floating minimal HUD — fades in only when hovering the viewport */}
            <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                onClick={toggleMute}
                onPointerEnter={playHoverTick}
                aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                title={isMuted ? "Unmute" : "Mute"}
                className="pointer-events-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-black/65 text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
              >
                {isMuted ? (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M11 5 6 9H2v6h4l5 4V5ZM22 9l-6 6M16 9l6 6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M11 5 6 9H2v6h4l5 4V5ZM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                onPointerEnter={playHoverTick}
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                className="pointer-events-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-black/65 text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={stopGame}
                onPointerEnter={playHoverTick}
                aria-label="Close game"
                title="Close"
                className="pointer-events-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-black/65 text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path
                    d="M18 6 6 18M6 6l12 12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={launchGame}
            onPointerEnter={playHoverTick}
            aria-label="Run game in browser"
            className="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden text-left"
          >
            <Image
              src="/projects/momo-the-curse/1-screenshot.png"
              alt="Momo: The Curse screenshot"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 768px"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-black/35 transition-colors duration-300 group-hover:bg-black/50" />

            <span className="relative z-10 inline-flex items-center gap-2.5 rounded-lg border border-white/25 bg-black/75 px-4 py-2.5 text-sm font-medium text-white shadow-lg backdrop-blur-md transition-all duration-200 group-hover:scale-[1.03] group-hover:border-white/45 group-hover:bg-black/90">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect x="2" y="6" width="20" height="12" rx="4" />
                <path d="M6 12h4M8 10v4" />
                <circle cx="15.5" cy="11" r="1" fill="currentColor" />
                <circle cx="17.5" cy="13" r="1" fill="currentColor" />
              </svg>
              <span>Run game</span>
            </span>
          </button>
        )}
      </div>

      {/* Controls legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-xs text-muted">
        {CONTROLS.map((ctrl) => (
          <span key={ctrl.label} className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1">
              {ctrl.keys.map((k) => (
                <kbd
                  key={k}
                  className="rounded border border-border bg-background-raised px-1.5 py-0.5 font-mono text-[10px] text-foreground"
                >
                  {k}
                </kbd>
              ))}
            </span>
            <span>{ctrl.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

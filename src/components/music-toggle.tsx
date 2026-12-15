"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "@/components/icons";
import {
  connectMusicElement,
  getAudioEnergy,
  playHoverTick,
  playToggleSound,
} from "@/lib/audio";
import { backgroundMusic } from "@/lib/site";

/**
 * Bottom-left circular music toggle, inspired by the same pattern on
 * mathis-biabiany.fr — click to play/pause a looping background track,
 * hover to reveal a credit link to the artist. Starts paused (no
 * autoplay): surprising a visitor with audio is exactly the UX risk that
 * makes background music a bold choice on a portfolio, so it's strictly
 * opt-in.
 */
export function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ringRef = useRef<HTMLSpanElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // `volume` isn't a valid JSX attribute on <audio> (TypeScript rejects it —
  // it's a DOM property, not an HTML content attribute), so it has to be set
  // imperatively. Softer than full volume so it reads as ambient background
  // music rather than something demanding attention.
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = 0.35;
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    let raf = 0;
    const updateVisualizer = () => {
      const energy = getAudioEnergy();
      for (let i = 0; i < 4; i++) {
        const bar = barRefs.current[i];
        if (!bar) continue;
        const level = energy.bands[i] ?? 0;
        const px = 3 + level * 13;
        bar.style.height = `${px.toFixed(1)}px`;
      }
      if (ringRef.current) {
        const scale = 1 + energy.bass * 0.38;
        const opacity = Math.min(0.85, 0.2 + energy.bass * 0.65);
        ringRef.current.style.transform = `scale(${scale.toFixed(3)})`;
        ringRef.current.style.opacity = `${opacity.toFixed(2)}`;
      }
      raf = requestAnimationFrame(updateVisualizer);
    };
    raf = requestAnimationFrame(updateVisualizer);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    // `isPlaying` is derived from the audio element's own play/pause
    // events (below), not set optimistically here — if the browser blocks
    // playback (e.g. no user-gesture credit, autoplay policy), `play()`
    // rejects and the button correctly stays showing "play" instead of
    // desyncing from what's actually happening.
    if (audio.paused) {
      connectMusicElement(audio);
      playToggleSound(true);
      audio.play().catch(() => {});
    } else {
      audio.pause();
      playToggleSound(false);
    }
  }

  return (
    <div className="group fixed bottom-5 left-5 z-40 flex items-center opacity-60 transition-opacity hover:opacity-100 focus-within:opacity-100">
      <audio
        ref={audioRef}
        src={backgroundMusic.src}
        loop
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <button
        type="button"
        onClick={toggle}
        onPointerEnter={playHoverTick}
        aria-label={isPlaying ? "Pause background music" : "Play background music"}
        aria-pressed={isPlaying}
        className="relative flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background-raised text-foreground shadow-sm transition-colors hover:border-accent hover:text-accent"
      >
        {isPlaying && (
          <span
            ref={ringRef}
            className="pointer-events-none absolute inset-0 rounded-full border border-accent motion-reduce:hidden"
          />
        )}
        {isPlaying ? (
          <span aria-hidden="true" className="flex h-4 items-end gap-[2.5px]">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                ref={(el) => {
                  barRefs.current[i] = el;
                }}
                className="w-[2px] rounded-full bg-current"
                style={{ height: "4px" }}
              />
            ))}
          </span>
        ) : (
          <PlayIcon className="h-3.5 w-3.5 translate-x-[1px]" />
        )}
      </button>

      {isPlaying && (
        <a
          href={backgroundMusic.artistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-3 max-w-0 overflow-hidden whitespace-nowrap text-sm text-muted opacity-0 transition-all duration-300 group-hover:max-w-xs group-hover:opacity-100 group-focus-within:max-w-xs group-focus-within:opacity-100 hover:text-accent"
        >
          Music by {backgroundMusic.artist}
        </a>
      )}
    </div>
  );
}

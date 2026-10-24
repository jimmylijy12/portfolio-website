"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const SCRAMBLE_CHARS = "!<>-_\\/[]{}—=+*^?#_";

const TICK_MS = 24;
const SCRAMBLE_FRAMES = 4;
const CHAR_STAGGER = 1;

function randomGlyph(): string {
  return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
}

type ScrambleTextProps = {
  text: string;
  className?: string;
  /** Scramble when pointer enters the element or its closest interactive parent (`a`, `button`) */
  scrambleOnHover?: boolean;
  /** Scramble once when the element scrolls into the viewport */
  scrambleOnView?: boolean;
  /** Continuously scramble while the left mouse button is held down (NUSX hero title style) */
  scrambleOnHold?: boolean;
  /** Optional CSS selector for the container that listens for left-mouse hold (defaults to closest section) */
  holdScopeSelector?: string;
};

export function ScrambleText({
  text,
  className = "",
  scrambleOnHover = true,
  scrambleOnView = false,
  scrambleOnHold = false,
  holdScopeSelector,
}: ScrambleTextProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(text);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevTextRef = useRef(text);

  const stop = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const play = useCallback(
    (targetText: string, fromText?: string) => {
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setDisplay(targetText);
        return;
      }

      stop();
      const source = fromText ?? targetText;
      const maxLen = Math.max(source.length, targetText.length);
      let tick = 0;

      intervalRef.current = setInterval(() => {
        let out = "";
        let doneCount = 0;

        for (let i = 0; i < maxLen; i++) {
          const ch = targetText[i] ?? "";
          if (ch === " ") {
            out += " ";
            doneCount++;
            continue;
          }
          const start = i * CHAR_STAGGER;
          const end = start + SCRAMBLE_FRAMES * CHAR_STAGGER;

          if (tick < start) {
            out += source[i] ?? targetText[i] ?? "";
          } else if (tick < end) {
            out += randomGlyph();
          } else {
            out += ch;
            doneCount++;
          }
        }

        setDisplay(out);
        if (doneCount >= maxLen) {
          stop();
          setDisplay(targetText);
        }
        tick++;
      }, TICK_MS);
    },
    [stop]
  );

  const holdCharOrderRef = useRef<number>(0);

  const startContinuousScramble = useCallback(
    (targetText: string) => {
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      stop();
      const nonSpaceIndices: number[] = [];
      for (let i = 0; i < targetText.length; i++) {
        if (targetText[i] !== " ") nonSpaceIndices.push(i);
      }
      if (nonSpaceIndices.length === 0) return;

      const tickScramble = () => {
        const slot = Math.min(
          nonSpaceIndices.length - 1,
          Math.max(0, holdCharOrderRef.current)
        );
        const scrambleIdx = nonSpaceIndices[slot];
        const chars = targetText.split("");
        chars[scrambleIdx] = randomGlyph();
        setDisplay(chars.join(""));
      };

      tickScramble();
      intervalRef.current = setInterval(tickScramble, 40);
    },
    [stop]
  );

  // Scramble when `text` prop changes dynamically
  useEffect(() => {
    if (prevTextRef.current !== text) {
      const from = prevTextRef.current;
      prevTextRef.current = text;
      play(text, from);
    }
  }, [text, play]);

  // Hover trigger (binds to closest `a`, `button`, or `[data-scramble-trigger]` like NUSX)
  useEffect(() => {
    if (!scrambleOnHover || scrambleOnHold) return;
    const el = spanRef.current;
    if (!el) return;

    const trigger =
      (el.closest("a, button, [data-scramble-trigger]") as HTMLElement | null) ?? el;

    const onPointerEnter = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      play(text);
    };

    trigger.addEventListener("pointerenter", onPointerEnter);
    return () => {
      trigger.removeEventListener("pointerenter", onPointerEnter);
    };
  }, [scrambleOnHover, scrambleOnHold, text, play]);

  // Left-mouse hold trigger (NUSX hero style: scrambles 1 character continuously while
  // left mouse is held, then restores the original text when released)
  useEffect(() => {
    if (!scrambleOnHold) return;
    const el = spanRef.current;
    if (!el) return;

    const scopeEl =
      (holdScopeSelector
        ? (document.querySelector(holdScopeSelector) as HTMLElement | null)
        : (el.closest("section") as HTMLElement | null)) ?? el;

    const nonSpaceCount = text.replace(/ /g, "").length;
    let isHolding = false;
    let startX = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, nav")) return;
      isHolding = true;
      startX = e.clientX;
      holdCharOrderRef.current = 0;
      startContinuousScramble(text);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isHolding || nonSpaceCount <= 1) return;
      const dx = Math.abs(e.clientX - startX);
      holdCharOrderRef.current = Math.min(
        nonSpaceCount - 1,
        Math.floor(dx / 45)
      );
    };

    const endHold = () => {
      if (!isHolding) return;
      isHolding = false;
      holdCharOrderRef.current = 0;
      stop();
      setDisplay(text);
    };

    scopeEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endHold);
    window.addEventListener("pointercancel", endHold);
    window.addEventListener("blur", endHold);

    return () => {
      scopeEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endHold);
      window.removeEventListener("pointercancel", endHold);
      window.removeEventListener("blur", endHold);
    };
  }, [scrambleOnHold, holdScopeSelector, text, startContinuousScramble, stop]);

  // Viewport reveal trigger
  useEffect(() => {
    if (!scrambleOnView || scrambleOnHold) return;
    const el = spanRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          play(text);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [scrambleOnView, scrambleOnHold, text, play]);

  useEffect(() => () => stop(), [stop]);

  return (
    <span
      ref={spanRef}
      className={`inline-grid overflow-hidden whitespace-nowrap align-baseline ${className}`}
    >
      <span className="invisible col-start-1 row-start-1 select-none">{text}</span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {display}
      </span>
    </span>
  );
}

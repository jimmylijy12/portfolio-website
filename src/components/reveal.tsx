"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import type { ReactNode } from "react";
import { useIsPreview } from "@/lib/preview-context";

gsap.registerPlugin(ScrollTrigger);

/** Fades and slides a single block up into view as it enters the viewport. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isPreview = useIsPreview();

  useGSAP(
    () => {
      if (isPreview || !ref.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(ref.current, {
        opacity: 0,
        y: 28,
        duration: 0.9,
        delay,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 85%",
          once: true,
        },
      });
    },
    { scope: ref, dependencies: [isPreview] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Fades and staggers the direct children of the container into view. */
export function RevealStagger({
  children,
  className,
  stagger = 0.1,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isPreview = useIsPreview();

  useGSAP(
    () => {
      if (isPreview || !ref.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(ref.current.children, {
        opacity: 0,
        y: 32,
        duration: 0.8,
        stagger,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 85%",
          once: true,
        },
      });
    },
    { scope: ref, dependencies: [isPreview] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

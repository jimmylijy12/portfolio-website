"use client";

import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { SKILL_SHAPES, SkillsParticles } from "@/components/skills-particles";
import { TechBadge } from "@/components/tech-badge";
import { playHoverTick, playMorphSound } from "@/lib/audio";
import { useIsPreview } from "@/lib/preview-context";
import { skills } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger);

export function Skills() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const userInteractedRef = useRef(false);
  const isPreview = useIsPreview();

  const activeShape = SKILL_SHAPES[activeIndex] ?? SKILL_SHAPES[0];

  const selectDomain = (idx: number, isClick = false) => {
    userInteractedRef.current = true;
    setActiveIndex((prev) => {
      if (prev !== idx) {
        if (isClick) playMorphSound(idx);
        else playHoverTick();
      } else if (isClick) {
        playMorphSound(idx);
      }
      return idx;
    });
  };

  const stepDomain = (delta: number) => {
    userInteractedRef.current = true;
    setActiveIndex((prev) => {
      const next = (prev + delta + skills.length) % skills.length;
      playMorphSound(next);
      return next;
    });
  };

  // Gentle scroll-linked entrance + natural domain progression as you scroll
  // through the section (unless the user has manually clicked/dragged a domain).
  useGSAP(
    () => {
      if (isPreview || !sectionRef.current || !stageRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        stageRef.current,
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            end: "top 30%",
            scrub: true,
          },
        }
      );

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 45%",
        end: "bottom 55%",
        onUpdate: (self) => {
          if (userInteractedRef.current) return;
          const nextIdx = Math.min(
            skills.length - 1,
            Math.floor(self.progress * skills.length)
          );
          setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
        },
      });
    },
    { scope: sectionRef, dependencies: [isPreview] }
  );

  return (
    <section
      id={isPreview ? undefined : "skills"}
      ref={sectionRef}
      className={`relative flex w-full flex-col justify-center overflow-hidden bg-background ${
        isPreview
          ? "min-h-[840px] py-12"
          : "min-h-[100svh] py-24 sm:py-32"
      }`}
    >
      {/* Full-Bleed 3D Morphing Particle Stage — feathered vertically so it
          emerges organically from the page background as you scroll in and
          dissolves seamlessly into the footer below */}
      <div
        ref={stageRef}
        className=" absolute inset-x-0 -top-16 -bottom-16 z-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_15%,black_85%,transparent_100%)]"
      >
        <SkillsParticles
          activeIndex={activeIndex}
          onSelectIndex={(idx) => {
            userInteractedRef.current = true;
            setActiveIndex(idx);
          }}
        />
      </div>

      {/* Subtle radial readability glow behind the left editorial column only */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-background/40 via-transparent to-background/40 lg:bg-[radial-gradient(ellipse_55%_65%_at_24%_52%,var(--background)_0%,transparent_100%)] lg:opacity-85"
      />

      {/* Editorial Content Container — shares the exact edge-to-edge horizontal alignment of Projects */}
      <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-[1920px] flex-1 flex-col justify-between px-3 sm:px-5 lg:px-6 xl:px-8">
        {/* Section Heading */}
        <Reveal className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            <ScrambleText text="03 / Capabilities" scrambleOnView />
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Technical specifications
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Six core engineering domains rendered as interactive 3D particle
            topologies. Select a domain below or drag the 3D field to morph.
          </p>
        </Reveal>

        {/* Main Two-Column Open Stage: Left Editorial Domain Accordion (5 cols), Right Open 3D Sculpture (7 cols) */}
        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:mt-12 lg:grid-cols-12">
          <div
            data-interactive
            className="pointer-events-auto flex flex-col lg:col-span-5 xl:col-span-5"
          >
            <div className="divide-y divide-border/60 border-y border-border/60">
              {skills.map((group, idx) => {
                const shape = SKILL_SHAPES[idx];
                const isActive = idx === activeIndex;

                return (
                  <div key={group.category} className="py-3.5 sm:py-4">
                    <button
                      type="button"
                      data-scramble-trigger
                      onClick={() => selectDomain(idx, true)}
                      onMouseEnter={() => selectDomain(idx, false)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-125"
                          style={{
                            backgroundColor: shape?.accentDark ?? "#7c6cff",
                            opacity: isActive ? 1 : 0.4,
                          }}
                        />
                        <span className="font-mono text-xs tracking-[0.16em] text-muted">
                          0{idx + 1}
                        </span>
                        <span
                          className={`text-base font-medium tracking-tight transition-colors sm:text-lg ${
                            isActive
                              ? "text-foreground"
                              : "text-muted group-hover:text-foreground"
                          }`}
                        >
                          <ScrambleText text={group.category} />
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        {isActive && shape && (
                          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-accent sm:inline">
                            {shape.shapeName}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] transition-colors ${
                            isActive
                              ? "bg-foreground text-background"
                              : "bg-foreground/[0.06] text-muted"
                          }`}
                        >
                          {group.items.length}
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          key="content"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.28,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3.5 pb-1 pl-7">
                            <p className="text-xs leading-relaxed text-muted sm:text-sm">
                              {activeShape.subtitle}
                            </p>
                            <div className="mt-3.5 flex flex-wrap gap-2">
                              {group.items.map((item) => (
                                <TechBadge key={item} name={item} />
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Minimal floating stage controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/70 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => stepDomain(-1)}
                  aria-label="Previous skill domain"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full font-mono text-xs text-muted transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  ←
                </button>
                <span className="px-2 font-mono text-[11px] text-muted">
                  0{activeIndex + 1} / 0{skills.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepDomain(1)}
                  aria-label="Next skill domain"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full font-mono text-xs text-muted transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  →
                </button>
              </div>

              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted/75">
                {activeShape.topologySpec}
              </span>
            </div>
          </div>

          {/* Right 7 columns stay completely open for the 3D particle sculpture */}
          <div className="min-h-[320px] lg:col-span-7 lg:min-h-[540px]" />
        </div>
      </div>
    </section>
  );
}

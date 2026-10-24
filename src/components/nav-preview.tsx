"use client";

import { useEffect, useState } from "react";
import { About } from "@/components/about";
import { Footer } from "@/components/footer";
import { Projects } from "@/components/projects";
import { Skills } from "@/components/skills";
import {
  PreviewActiveProvider,
  PreviewModeProvider,
} from "@/lib/preview-context";

export type NavSectionHref = "#about" | "#projects" | "#skills" | "#contact";

/**
 * Each section renders its actual live component inside a 1440px-wide virtual
 * desktop viewport scaled down via CSS transform (`transformOrigin: "top left"`).
 * Different virtual heights & scale factors per section cause the dropdown preview
 * window to smoothly morph its width & height as the cursor glides across nav links,
 * matching NUSX while displaying the exact real section (with live animations).
 */
export const PREVIEW_DIMENSIONS: Record<
  NavSectionHref,
  {
    virtualWidth: number;
    virtualHeight: number;
    scale: number;
    width: number;
    height: number;
    tag: string;
    title: string;
  }
> = {
  "#about": {
    virtualWidth: 1440,
    virtualHeight: 920,
    scale: 0.25,
    width: 360,
    height: 230,
    tag: "01 / ABOUT",
    title: "Background & Craft",
  },
  "#projects": {
    virtualWidth: 1440,
    virtualHeight: 1040,
    scale: 0.265,
    width: 382,
    height: 276,
    tag: "02 / PROJECTS",
    title: "Selected Works",
  },
  "#skills": {
    virtualWidth: 1440,
    virtualHeight: 860,
    scale: 0.28,
    width: 403,
    height: 241,
    tag: "03 / SPECIFICATIONS",
    title: "Technical Specifications",
  },
  "#contact": {
    virtualWidth: 1440,
    virtualHeight: 740,
    scale: 0.24,
    width: 346,
    height: 178,
    tag: "04 / CONTACT",
    title: "Get In Touch",
  },
};

export function NavPreview({
  hoveredHref,
  offsetX,
}: {
  hoveredHref: NavSectionHref | null;
  offsetX: number;
}) {
  // Remember the last hovered section while fading out so dimensions don't snap mid-exit
  const [lastHref, setLastHref] = useState<NavSectionHref>("#about");
  const [mountedSections, setMountedSections] = useState<
    Record<NavSectionHref, boolean>
  >({
    "#about": false,
    "#projects": false,
    "#skills": false,
    "#contact": false,
  });

  useEffect(() => {
    if (hoveredHref) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLastHref(hoveredHref);
      setMountedSections((prev) =>
        prev[hoveredHref] ? prev : { ...prev, [hoveredHref]: true }
      );
    }
  }, [hoveredHref]);

  const activeKey = hoveredHref ?? lastHref;
  const dims = PREVIEW_DIMENSIONS[activeKey];
  const isOpen = hoveredHref !== null;

  return (
    <div
      aria-hidden="true"
      style={{
        width: `${dims.width}px`,
        height: `${dims.height + 28}px`,
        transform: `translate3d(${offsetX}px, ${isOpen ? 0 : -6}px, 0) scale(${
          isOpen ? 1 : 0.96
        })`,
        opacity: isOpen ? 1 : 0,
      }}
      className="pointer-events-none absolute top-full left-1/2 mt-2.5 hidden -translate-x-1/2 select-none flex-col overflow-hidden rounded-2xl border border-foreground/[0.1] bg-background/90 shadow-[0_20px_50px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-[width,height,transform,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] sm:flex dark:border-white/[0.12] dark:bg-neutral-950/90 dark:shadow-[0_24px_60px_rgba(0,0,0,0.68)]"
    >
      {/* Top miniature browser/viewport chrome bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-b border-foreground/[0.07] bg-foreground/[0.025] px-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
          <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted">
            {dims.tag}
          </span>
        </div>
        <span className="font-mono text-[8px] font-medium tracking-tight text-foreground/80">
          {dims.title}
        </span>
      </div>

      {/* Smoothly crossfading miniature live viewports rendering the actual page sections */}
      <PreviewModeProvider value={true}>
        <div className="relative flex-1 overflow-hidden bg-background">
          {(["#about", "#projects", "#skills", "#contact"] as const).map(
            (href) => {
              const isCurrent = activeKey === href;
              const isActivelyHovered = hoveredHref === href;
              const sectionDims = PREVIEW_DIMENSIONS[href];
              const isSectionMounted = mountedSections[href];

              return (
                <PreviewActiveProvider key={href} value={isActivelyHovered}>
                  <div
                    className={`absolute inset-0 overflow-hidden transition-opacity duration-250 ${
                      isCurrent
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  >
                    {isSectionMounted && (
                      <div
                        style={{
                          width: `${sectionDims.virtualWidth}px`,
                          height: `${sectionDims.virtualHeight}px`,
                          transform: `scale(${sectionDims.scale})`,
                          transformOrigin: "top left",
                        }}
                        className="pointer-events-none overflow-hidden bg-background"
                      >
                        {href === "#about" && <About />}
                        {href === "#projects" && <Projects />}
                        {href === "#skills" && <Skills />}
                        {href === "#contact" && <Footer />}
                      </div>
                    )}
                  </div>
                </PreviewActiveProvider>
              );
            }
          )}
        </div>
      </PreviewModeProvider>
    </div>
  );
}

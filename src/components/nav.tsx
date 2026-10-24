"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { NavPreview, type NavSectionHref } from "@/components/nav-preview";
import { ScrambleText } from "@/components/scramble-text";
import { ThemeToggle } from "@/components/theme-toggle";
import { playClickPop, playHoverTick } from "@/lib/audio";
import { site } from "@/lib/site";

const links: { label: string; href: NavSectionHref }[] = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

// `scroll-behavior: smooth` used to be global (html { ... } in globals.css),
// but that also caught Next.js's own scroll-to-top on route navigation —
// clicking into a project page would land, then visibly animate up to the
// top. Scoping smooth scrolling to just these in-page hash links (the only
// place it's actually wanted) keeps page navigation instant.
function smoothScrollTo(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const id = href.slice(1);
  const target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });
}

export function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [activeHref, setActiveHref] = useState<NavSectionHref | null>(null);
  const [litHref, setLitHref] = useState<NavSectionHref | null>(null);
  const [hoveredHref, setHoveredHref] = useState<NavSectionHref | null>(null);
  const [previewOffsetX, setPreviewOffsetX] = useState(0);
  const isBarHoveredRef = useRef(false);

  const movePillTo = useCallback((el: HTMLElement | null, immediate = false) => {
    const pill = pillRef.current;
    const menu = menuRef.current;
    if (!pill || !menu || !el) return;

    const itemRect = el.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const x = Math.round(itemRect.left - menuRect.left);
    const w = Math.round(itemRect.width);
    const wasHidden = pill.style.opacity !== "1";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (immediate || reduceMotion || wasHidden) {
      pill.style.transition = "none";
      pill.style.transform = `translateX(${x}px)`;
      pill.style.width = `${w}px`;
      void pill.offsetWidth;
      pill.style.transition = "";
      pill.style.opacity = "1";
    } else {
      pill.style.transform = `translateX(${x}px)`;
      pill.style.width = `${w}px`;
    }
  }, []);

  const updatePreviewOffset = useCallback((el: HTMLElement | null) => {
    const nav = navRef.current;
    if (!nav || !el) return;
    const navRect = nav.getBoundingClientRect();
    const itemRect = el.getBoundingClientRect();
    const navCenter = navRect.left + navRect.width / 2;
    const itemCenter = itemRect.left + itemRect.width / 2;
    // Gently shift the dropdown toward the hovered link (clamped so it stays centered under the compact pill)
    const rawDelta = (itemCenter - navCenter) * 0.55;
    setPreviewOffsetX(Math.round(Math.max(-90, Math.min(90, rawDelta))));
  }, []);

  const hidePill = useCallback(() => {
    const pill = pillRef.current;
    if (pill) {
      pill.style.opacity = "0";
    }
    setLitHref(null);
  }, []);

  const restPill = useCallback(() => {
    if (activeHref && itemRefs.current[activeHref]) {
      movePillTo(itemRefs.current[activeHref]);
      setLitHref(activeHref);
    } else {
      hidePill();
    }
  }, [activeHref, movePillTo, hidePill]);

  // Track which section is currently in view so the pill can rest on it
  useEffect(() => {
    let rafId = 0;
    const updateActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      if (scrollY < window.innerHeight * 0.45) {
        setActiveHref((prev) => (prev === null ? prev : null));
        return;
      }

      let current: NavSectionHref | null = null;
      const triggerLine = window.innerHeight * 0.4;
      for (const link of links) {
        const el = document.getElementById(link.href.slice(1));
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerLine) {
          current = link.href;
        }
      }
      setActiveHref((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Keep pill synced with active section when not actively hovering the menu
  useEffect(() => {
    if (isBarHoveredRef.current) return;
    if (activeHref && itemRefs.current[activeHref]) {
      movePillTo(itemRefs.current[activeHref]);
      setLitHref(activeHref);
    } else {
      hidePill();
    }
  }, [activeHref, movePillTo, hidePill]);

  // Reposition pill on resize
  useEffect(() => {
    const onResize = () => {
      if (litHref && itemRefs.current[litHref]) {
        movePillTo(itemRefs.current[litHref], true);
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [litHref, movePillTo]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3.5 sm:px-6 sm:pt-4"
    >
      <nav
        ref={navRef}
        className="pointer-events-auto relative flex w-fit max-w-full items-center gap-4 rounded-full border border-foreground/[0.09] bg-background/35 px-3.5 py-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.06)] backdrop-blur-md sm:gap-6 sm:px-5 sm:py-1.5 dark:border-white/[0.11] dark:bg-white/[0.035] dark:shadow-[0_8px_28px_rgba(0,0,0,0.34)]"
      >
        <a
          href="/#top"
          onClick={(e) => {
            setHoveredHref(null);
            smoothScrollTo(e, "#top");
          }}
          className="pl-1 font-mono text-xs font-semibold tracking-tight text-foreground sm:text-sm"
        >
          <ScrambleText text={site.shortName} />
        </a>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <ul
            ref={menuRef}
            onPointerLeave={() => {
              isBarHoveredRef.current = false;
              setHoveredHref(null);
              restPill();
            }}
            className="relative flex items-center gap-0.5 sm:gap-1"
          >
            <span
              ref={pillRef}
              aria-hidden="true"
              style={{ opacity: 0, width: 0 }}
              className="pointer-events-none absolute inset-y-0 left-0 rounded-full border border-foreground/12 bg-foreground/[0.07] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/15 dark:bg-white/[0.09]"
            />
            {links.map((link) => {
              const isLit = litHref === link.href;
              return (
                <li key={link.href} className="relative z-10">
                  <a
                    ref={(el) => {
                      itemRefs.current[link.href] = el;
                    }}
                    href={`/${link.href}`}
                    onClick={(e) => {
                      playClickPop();
                      setHoveredHref(null);
                      smoothScrollTo(e, link.href);
                    }}
                    onPointerEnter={(e) => {
                      playHoverTick();
                      isBarHoveredRef.current = true;
                      setLitHref(link.href);
                      setHoveredHref(link.href);
                      movePillTo(e.currentTarget);
                      updatePreviewOffset(e.currentTarget);
                    }}
                    onFocus={(e) => {
                      setLitHref(link.href);
                      setHoveredHref(link.href);
                      movePillTo(e.currentTarget);
                      updatePreviewOffset(e.currentTarget);
                    }}
                    onBlur={() => {
                      setHoveredHref(null);
                    }}
                    className={`inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.13em] transition-colors duration-200 sm:px-3 sm:py-1.5 sm:text-xs ${
                      isLit ? "text-foreground" : "text-muted hover:text-foreground"
                    }`}
                  >
                    <ScrambleText text={link.label} />
                  </a>
                </li>
              );
            })}
          </ul>
          <ThemeToggle />
        </div>

        {/* Smooth-resizing NUSX-style miniature live section preview */}
        <NavPreview hoveredHref={hoveredHref} offsetX={previewOffsetX} />
      </nav>
    </motion.header>
  );
}


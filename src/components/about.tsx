"use client";

import { useGSAP } from "@gsap/react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef, useState } from "react";
import { ScrambleText } from "@/components/scramble-text";
import { playClickPop, playHoverTick } from "@/lib/audio";
import { useIsPreview } from "@/lib/preview-context";

gsap.registerPlugin(ScrollTrigger);

// Scattered photo positions for the floating-photos layer — modeled on
// Anthropic's "built on hard questions" background asset (images pop in as
// the card expands, then drift continuously). Each sits in the left/right
// gutter outside the centered max-w-3xl content column, so it never
// overlaps the text regardless of scroll position. Desktop only (lg+):
// below that breakpoint the card is nearly full-width already, so there's
// no gutter for photos to live in without covering the content.
const floatingPhotos: {
  src: string;
  side: "left" | "right";
  top: string;
  offset: string;
  size: number;
  rotate: number;
  caption: string;
}[] = [
  { src: "/about/photos/p01.jpg", side: "left", top: "5%", offset: "4%", size: 108, rotate: -6, caption: "01 · ARCHIVE" },
  { src: "/about/photos/p07.jpg", side: "right", top: "9%", offset: "3%", size: 92, rotate: 5, caption: "02 · CAMPUS" },
  { src: "/about/photos/p03.jpg", side: "left", top: "21%", offset: "10%", size: 86, rotate: 4, caption: "03 · BUILD" },
  { src: "/about/photos/p09.jpg", side: "right", top: "24%", offset: "9%", size: 114, rotate: -4, caption: "04 · STUDIO" },
  { src: "/about/photos/p05.jpg", side: "left", top: "39%", offset: "2%", size: 98, rotate: 7, caption: "05 · LATE NIGHT" },
  { src: "/about/photos/p11.jpg", side: "right", top: "41%", offset: "11%", size: 90, rotate: -8, caption: "06 · PROTOTYPE" },
  { src: "/about/photos/p02.jpg", side: "left", top: "55%", offset: "9%", size: 92, rotate: -3, caption: "07 · FIELD" },
  { src: "/about/photos/p08.jpg", side: "right", top: "57%", offset: "3%", size: 106, rotate: 6, caption: "08 · SHIP DAY" },
  { src: "/about/photos/p04.jpg", side: "left", top: "71%", offset: "3%", size: 102, rotate: 5, caption: "09 · PLAYTEST" },
  { src: "/about/photos/p10.jpg", side: "right", top: "73%", offset: "10%", size: 88, rotate: -5, caption: "10 · NOTES" },
  { src: "/about/photos/p06.jpg", side: "left", top: "87%", offset: "11%", size: 84, rotate: -7, caption: "11 · SKETCH" },
  { src: "/about/photos/p12.jpg", side: "right", top: "89%", offset: "4%", size: 96, rotate: 3, caption: "12 · RELEASE" },
];

const education = [
  {
    logo: "/about/logos/hci.png",
    title: "Integrated Programme",
    institution: "Hwa Chong Institution",
    period: "2017 - 2022",
  },
  {
    logo: "/about/logos/nus.png",
    title: "B.Sc. Computer Science",
    institution: "National University of Singapore",
    period: "2025 - Present",
  },
];

// This card is intentionally always the OPPOSITE of the page background —
// matches how Anthropic's own "built on hard questions" section stays on a
// fixed dark slab regardless of the surrounding page. But since our page
// background itself goes near-black in dark mode, a hardcoded dark card
// would blend invisibly into it there — so instead of a fixed color, these
// reference theme-aware CSS custom properties (globals.css) that flip: dark
// card on the light page, light card on the dark page, always contrasting.
const CARD_BG = "var(--about-card-bg)";
const CARD_FG = "var(--about-card-fg)";
const CARD_MUTED = "var(--about-card-muted)";
const CARD_BORDER = "var(--about-card-border)";
const CARD_ACCENT = "var(--about-card-accent)";

/**
 * Card reveal modeled on anthropic.com's "built on hard questions" section.
 * The user pulled the live DOM/CSS directly from devtools, which confirmed
 * the ground truth this was previously guessed at:
 *  - The animated element (`[data-scroll="bg"]`) tweens exactly four
 *    properties: `border-radius`, `margin-top`, `margin-bottom`, and
 *    `max-width` — NOT `margin-left`/`margin-right`. It stays centered via
 *    auto margins while `max-width` grows from an inset percentage to 100%.
 *  - `ScrollTrigger.getAll()` + checking `.progress` before/after scrolling
 *    back to the top confirmed progress goes 1 -> 0 on the way back, i.e.
 *    it's genuinely scroll-position-linked (`scrub: true`), not a one-shot.
 *
 * Two SEPARATE tweens with separate ScrollTriggers, not one combined
 * timeline: the card (and its text) fades in early, fully legible well
 * before the width starts changing — text is never staged in piece by
 * piece. The width/margin/radius widen only starts once the section is
 * about half scrolled-through (`start: "center center"`), well after the
 * fade-in has already finished, matching the user's description of
 * watching Anthropic's own version (text sits inside a still-narrow card,
 * then the card widens as you keep scrolling).
 *
 * The ScrollTrigger's `trigger` is the outer `<section>`, not the card
 * itself — animating `margin-top`/`margin-bottom` on the SAME element used
 * as the trigger creates a feedback loop (the margin shift moves the
 * element, which shifts where "center center" etc. measure from, producing
 * a visible jump/dip partway through). Anthropic's version avoids this too
 * — their trigger is the stable `.duraldar-cta_section` ancestor, not the
 * `[data-scroll="bg"]` div that actually gets the margin animated on it.
 *
 * The two-speed feel (quick jump, then a long gradual crawl to full-bleed)
 * is a single tween using a custom ease, not two chained `fromTo` calls on
 * the same properties — chaining two fromTo's back to back on the same
 * target/properties produced a GSAP immediate-render bug where the
 * geometry rendered its end state before the trigger had even started.
 *
 * A second live-devtools sample (the user pasted a mid-scroll snapshot of
 * `.big-cta_scroll-bg`'s inline style, which was then confirmed against
 * fresh at-rest/fully-expanded reads) revealed a piece this was missing
 * entirely: Anthropic nests a SECOND animated element inside the card
 * (`.big-cta_container`) whose own `margin-top`/`margin-bottom` goes the
 * *opposite* direction from what you'd guess — 0px at rest, growing to
 * 64px once fully expanded. It makes sense once you think about it: while
 * the card is small and inset, its own rounded frame already gives the
 * content breathing room; once it goes full-bleed, that framing is gone,
 * so the inner content compensates by pushing its own margin out instead.
 * Ported as a second `contentRef` tween, `0rem -> 4rem`, using the exact
 * same ScrollTrigger config as the outer card's tween so they stay in
 * lockstep (two separate `gsap.fromTo` calls sharing identical `start`/
 * `end` on the same trigger element compute identical scroll-derived
 * progress, so no explicit synchronization is needed).
 */
function quickThenGradual(t: number) {
  const cut = 0.15;
  const cutValue = 0.55;
  if (t < cut) {
    const local = t / cut;
    return cutValue * (1 - Math.pow(1 - local, 3));
  }
  const local = (t - cut) / (1 - cut);
  return cutValue + (1 - cutValue) * (1 - Math.pow(1 - local, 2));
}

export function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const photosRef = useRef<HTMLDivElement>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number | null>(null);
  const isPreview = useIsPreview();

  useGSAP(
    () => {
      if (!sectionRef.current || !cardRef.current || !contentRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // In navbar preview mode, render the card immediately visible with
      // all floating photos continuously drifting in real time.
      if (isPreview) {
        gsap.set(cardRef.current, {
          opacity: 1,
          maxWidth: "88%",
          marginTop: "1.5rem",
          marginBottom: "1.5rem",
          borderRadius: 28,
        });
        if (photosRef.current) {
          const photoEls = Array.from(photosRef.current.children) as HTMLElement[];
          photoEls.forEach((el, i) => {
            gsap.set(el, {
              opacity: 1,
              scale: 1,
              rotation: floatingPhotos[i].rotate,
            });
            gsap.to(el, {
              y: gsap.utils.random(-14, 14),
              x: gsap.utils.random(-8, 8),
              rotation: `+=${gsap.utils.random(-6, 6)}`,
              duration: gsap.utils.random(2.6, 4.2),
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          });
        }
        return;
      }

      // Below `lg` the card's own animated width can dip under the text
      // column's max-w-3xl cap, so the paragraph itself becomes the
      // constraint and visibly rewraps mid-scroll. Same breakpoint the
      // floating photos already opt out at (no room for them either) — so
      // skip the whole expand animation there and let the card sit in its
      // flat, full-bleed CSS default instead (see className below).
      if (window.innerWidth < 1024) return;

      // Card (and all its text) fades in early — legible from the moment
      // it's in view, not staged in over the course of the scroll.
      gsap.fromTo(
        cardRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 95%",
            end: "top 75%",
            scrub: true,
          },
        }
      );

      // Width/margin/radius: `start` back to "center 85%" (the initial-jump
      // timing that felt right) — the previous "top 95%" made the whole
      // thing start too early. `end` extended past "top 40%" to "top top"
      // so the long gradual second phase gets more scroll distance to play
      // out over, without touching how early it begins.
      gsap.fromTo(
        cardRef.current,
        { maxWidth: "82%", marginTop: "3rem", marginBottom: "3rem", borderRadius: 28 },
        {
          maxWidth: "100%",
          marginTop: "0rem",
          marginBottom: "0rem",
          borderRadius: 0,
          ease: quickThenGradual,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "center 85%",
            end: "top top",
            scrub: true,
          },
        }
      );

      // Inner content wrapper's own margin — 0 at rest, growing to 4rem
      // (64px, matching the live-measured value) as the card expands, so
      // the content gains breathing room once the card's own rounded
      // framing disappears. Same trigger config as the card tween above so
      // the two stay perfectly in sync.
      gsap.fromTo(
        contentRef.current,
        { marginTop: "0rem", marginBottom: "0rem" },
        {
          marginTop: "4rem",
          marginBottom: "4rem",
          ease: quickThenGradual,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "center 85%",
            end: "top top",
            scrub: true,
          },
        }
      );

      // Floating photos: hidden until the card starts expanding, then pop
      // in with a randomized stagger (not scroll-scrubbed — a discrete
      // entrance feels like a reveal rather than something you drag in and
      // out with the scrollbar). Once popped in, each one drifts
      // continuously on its own randomized loop, independent of scroll —
      // until the card minimises back to its original state on the way
      // back up, at which point they fade back out and the drift stops.
      // Same `start` as the card's own width/margin tween above, so the
      // photos begin appearing at the exact moment the card starts
      // expanding, and start disappearing right as it starts collapsing
      // back to that same original state.
      if (photosRef.current) {
        const photoEls = Array.from(photosRef.current.children) as HTMLElement[];
        let floatTweens: gsap.core.Tween[] = [];

        photoEls.forEach((el, i) => {
          gsap.set(el, { opacity: 0, scale: 0.5, rotation: floatingPhotos[i].rotate });
        });

        const stopFloating = () => {
          floatTweens.forEach((t) => t.kill());
          floatTweens = [];
        };

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "center 85%",
          onEnter: () => {
            stopFloating();
            gsap.killTweensOf(photoEls);
            gsap.to(photoEls, {
              opacity: 1,
              scale: 1,
              duration: 0.6,
              ease: "back.out(1.6)",
              stagger: { each: 0.08, from: "random" },
            });

            floatTweens = photoEls.map((el) =>
              gsap.to(el, {
                y: gsap.utils.random(-14, 14),
                x: gsap.utils.random(-8, 8),
                rotation: `+=${gsap.utils.random(-6, 6)}`,
                duration: gsap.utils.random(3, 5),
                delay: 0.4 + gsap.utils.random(0, 1),
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              })
            );
          },
          onLeaveBack: () => {
            stopFloating();
            gsap.killTweensOf(photoEls);
            gsap.to(photoEls, {
              opacity: 0,
              scale: 0.5,
              duration: 0.35,
              ease: "power2.in",
              stagger: { each: 0.03, from: "random" },
            });
          },
        });
      }
    },
    { scope: sectionRef, dependencies: [isPreview] }
  );

  return (
    <section
      id={isPreview ? undefined : "about"}
      ref={sectionRef}
      className={`w-full ${isPreview ? "py-6" : "py-20 sm:py-28"}`}
    >
      <div
        ref={cardRef}
        className={`relative mx-auto overflow-hidden border ${
          isPreview
            ? "my-4 max-w-[88%] rounded-[28px]"
            : "my-0 max-w-full rounded-none lg:my-12 lg:max-w-[82%] lg:rounded-[28px]"
        }`}
        style={{
          backgroundColor: CARD_BG,
          borderColor: CARD_BORDER,
          transition: "background-color 0.3s ease, border-color 0.3s ease",
        }}
      >
        <div
          ref={photosRef}
          className={`pointer-events-none absolute inset-0 z-20 ${
            isPreview ? "block" : "hidden lg:block"
          }`}
        >
          {floatingPhotos.map((photo, idx) => (
            <div
              key={photo.src}
              className="pointer-events-none absolute"
              style={{
                [photo.side]: photo.offset,
                top: photo.top,
                width: photo.size,
                zIndex: activePhotoIdx === idx ? 40 : 10,
                opacity: 0,
                transform: `scale(0.5) rotate(${photo.rotate}deg)`,
              }}
            >
              <motion.div
                drag={!isPreview}
                dragConstraints={{ top: -55, bottom: 55, left: -75, right: 75 }}
                dragElastic={0.55}
                dragTransition={{ bounceStiffness: 280, bounceDamping: 20 }}
                whileHover={
                  isPreview
                    ? undefined
                    : { scale: 1.1, rotate: -photo.rotate * 0.65 }
                }
                whileDrag={
                  isPreview
                    ? undefined
                    : { scale: 1.18, rotate: -photo.rotate }
                }
                onPointerEnter={() => {
                  if (!isPreview) playHoverTick();
                }}
                onDragStart={() => {
                  setActivePhotoIdx(idx);
                  playClickPop(1.15);
                }}
                onDragEnd={() => {
                  playClickPop(0.85);
                }}
                className={`group/polaroid select-none rounded-md bg-white p-1.5 pb-2 shadow-lg transition-shadow duration-200 hover:shadow-2xl ${
                  isPreview ? "pointer-events-none" : "pointer-events-auto cursor-grab active:cursor-grabbing"
                }`}
              >
                <Image
                  src={photo.src}
                  alt=""
                  width={200}
                  height={200}
                  draggable={false}
                  className="pointer-events-none h-auto w-full rounded-sm object-cover"
                />
                <div className="mt-1 flex items-center justify-between px-0.5 font-mono text-[7px] uppercase tracking-[0.12em] text-neutral-400 transition-colors group-hover/polaroid:text-neutral-700">
                  <span>{photo.caption}</span>
                </div>
              </motion.div>
            </div>
          ))}
        </div>

        <div
          ref={contentRef}
          className="relative z-10 mx-auto max-w-3xl px-6 py-14 sm:py-20"
          style={{ marginTop: "0rem", marginBottom: "0rem" }}
        >
          <p
            className="font-mono text-xs uppercase tracking-[0.2em]"
            style={{ color: CARD_ACCENT, transition: "color 0.3s ease" }}
          >
            <ScrambleText text="About" scrambleOnView />
          </p>

          <p
            className="mt-6 text-2xl leading-relaxed sm:text-3xl text-balance"
            style={{ color: CARD_FG, transition: "color 0.3s ease" }}
          >
            I&apos;m a second-year Computer Science student at the National University of
            Singapore. Most of what I know, I&apos;ve learned by shipping: a couple of games, a
            couple of apps, and a couple of products, one built for a school project that
            turned into something people actually use, the other an iOS app with paying
            subscribers.
          </p>

          <p
            className="mt-6 max-w-xl text-base leading-relaxed"
            style={{ color: CARD_MUTED, transition: "color 0.3s ease" }}
          >
            I like working end to end: game loops in Unity and Godot, native iOS in Swift,
            full-stack products in Next.js. For now that means splitting time between coursework
            and whatever side project has my attention that week.
          </p>

          <div
            className="mt-12 border-t pt-8"
            style={{ borderColor: CARD_BORDER, transition: "border-color 0.3s ease" }}
          >
            <p
              className="font-mono text-xs uppercase tracking-[0.15em]"
              style={{ color: CARD_MUTED, transition: "color 0.3s ease" }}
            >
              <ScrambleText text="Education" scrambleOnView />
            </p>
            <div className="mt-6 flex flex-col gap-4">
              {education.map((edu) => (
                <div
                  key={edu.institution}
                  className="flex items-center gap-4 rounded-2xl border p-4"
                  style={{ borderColor: CARD_BORDER, transition: "border-color 0.3s ease" }}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1.5">
                    <Image
                      src={edu.logo}
                      alt=""
                      width={48}
                      height={48}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-base font-medium"
                      style={{ color: CARD_FG, transition: "color 0.3s ease" }}
                    >
                      {edu.title}
                    </p>
                    <p
                      className="text-sm"
                      style={{ color: CARD_MUTED, transition: "color 0.3s ease" }}
                    >
                      {edu.institution}
                    </p>
                  </div>
                  <p
                    className="shrink-0 font-mono text-xs"
                    style={{ color: CARD_MUTED, transition: "color 0.3s ease" }}
                  >
                    {edu.period}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

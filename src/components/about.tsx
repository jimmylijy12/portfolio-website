"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import Image from "next/image";
import { useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import { playClickPop, playHoverTick } from "@/lib/audio";
import { experience } from "@/lib/site";

const photos = Array.from(
  { length: 12 },
  (_, i) => `/about/photos/p${String(i + 1).padStart(2, "0")}.jpg`,
);

// Small, fixed tilts so the pile looks hand-stacked but renders the same on
// server and client (no Math.random during render).
const TILTS = [-4, 3, -2, 5, -5, 2, -3, 4, -1, 3, -4, 2];

const education = [
  {
    logo: "/about/logos/nus.png",
    title: "Bachelor of Computing, Computer Science",
    detail: "National University of Singapore · GPA 4.58 / 5.0",
    period: "2025 – 2029",
  },
  {
    logo: "/about/logos/hci.png",
    title: "Integrated Programme",
    detail: "Hwa Chong Institution",
    period: "2017 – 2022",
  },
];

/**
 * A pile of prints: click the top photo, or flick it sideways, and it goes
 * to the back of the pile. One small physical interaction instead of a
 * dozen floating polaroids.
 */
function PhotoPile() {
  const [order, setOrder] = useState(() => photos.map((_, i) => i));
  // A drag also ends in a click; this swallows that click so one flick
  // advances the pile once, not twice.
  const draggedRef = useRef(false);

  const sendTopToBack = (dir = 1) => {
    setOrder((o) => [...o.slice(1), o[0]]);
    playClickPop(dir > 0 ? 1.1 : 0.9);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    window.setTimeout(() => (draggedRef.current = false), 120);
    if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 500) {
      sendTopToBack(Math.sign(info.offset.x || 1));
    }
  };

  const visible = order.slice(0, 4);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative aspect-[6/7] w-full max-w-[250px] sm:max-w-[300px] lg:max-w-[340px]">
        <AnimatePresence initial={false}>
          {visible
            .map((photoIdx, depth) => {
              const isTop = depth === 0;
              return (
                <motion.button
                  key={photoIdx}
                  type="button"
                  aria-label={isTop ? `Photo ${photoIdx + 1} of 12. Show the next photo` : undefined}
                  aria-hidden={isTop ? undefined : true}
                  tabIndex={isTop ? 0 : -1}
                  onClick={
                    isTop
                      ? () => {
                          if (!draggedRef.current) sendTopToBack(1);
                        }
                      : undefined
                  }
                  onPointerEnter={isTop ? playHoverTick : undefined}
                  drag={isTop ? "x" : false}
                  dragSnapToOrigin
                  dragElastic={0.6}
                  onDragStart={() => (draggedRef.current = true)}
                  onDragEnd={isTop ? onDragEnd : undefined}
                  initial={{ scale: 0.9, y: 30, opacity: 0, rotate: TILTS[photoIdx] }}
                  animate={{
                    scale: 1 - depth * 0.04,
                    y: depth * 12,
                    opacity: 1,
                    rotate: isTop ? TILTS[photoIdx] * 0.4 : TILTS[photoIdx],
                  }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  whileHover={isTop ? { rotate: 0, scale: 1.015 } : undefined}
                  whileTap={isTop ? { scale: 0.98 } : undefined}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  style={{ zIndex: 10 - depth }}
                  className={`absolute inset-0 flex flex-col rounded-[6px] bg-white p-2.5 pb-10 shadow-[0_14px_40px_rgba(0,0,0,0.22)] ${
                    isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
                  }`}
                >
                  <Image
                    src={photos[photoIdx]}
                    alt=""
                    width={600}
                    height={600}
                    draggable={false}
                    priority={depth < 2}
                    className="pointer-events-none min-h-0 w-full flex-1 rounded-[3px] object-cover"
                  />
                </motion.button>
              );
            })
            .reverse()}
        </AnimatePresence>
      </div>
      <p className="text-xs text-muted">
        <span className="tabular-nums">{String(order[0] + 1).padStart(2, "0")} / 12</span>
        <span className="mx-2 text-muted/40">·</span>
        click or flick the photo
      </p>
    </div>
  );
}

export function About() {
  return (
    <section
      id="about"
      className="w-full scroll-mt-16 border-t border-border/70 px-6 py-24 sm:px-10 sm:py-32"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <PhotoPile />
        </div>

        <div>
          <SectionHeading index="01" title="About" />

          <p className="mt-8 text-2xl leading-snug text-balance text-foreground sm:text-[28px]">
            I&apos;m a second-year Computer Science student at the National University of
            Singapore. Most of what I know, I learned by shipping: two apps on the App Store, a
            live trip planner, a journaling product with Stripe billing, and two games.
          </p>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
            I like owning things end to end, from the idea and the design to the release and
            whatever breaks after it. Lately that has meant real teams too: product engineering at
            a pre-seed startup, and a chatbot for a non-profit with Developer Group @ NUS.
          </p>

          <h3 className="mt-16 text-sm font-medium text-foreground">Experience</h3>
          <ol className="mt-4 border-t border-border">
            {experience.map((job) => (
              <li
                key={job.title + job.when}
                className="grid gap-x-8 gap-y-1 border-b border-border py-5 sm:grid-cols-[8.5rem_1fr]"
              >
                <p className="text-sm tabular-nums text-muted">{job.when}</p>
                <div>
                  <p className="font-medium text-foreground">
                    {job.title}
                    <span className="font-normal text-muted"> · {job.org}</span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{job.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <h3 className="mt-14 text-sm font-medium text-foreground">Education</h3>
          <ul className="mt-4 border-t border-border">
            {education.map((edu) => (
              <li
                key={edu.title}
                className="grid grid-cols-[2.25rem_1fr] items-center gap-x-4 gap-y-1 border-b border-border py-4 sm:grid-cols-[2.25rem_1fr_auto]"
              >
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-white p-1">
                  <Image
                    src={edu.logo}
                    alt=""
                    width={36}
                    height={36}
                    className="h-full w-full object-contain"
                  />
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{edu.title}</p>
                  <p className="text-sm text-muted">{edu.detail}</p>
                </div>
                <p className="col-start-2 text-sm tabular-nums text-muted sm:col-start-auto">
                  {edu.period}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

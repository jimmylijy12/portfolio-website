"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { playHoverTick } from "@/lib/audio";
import type { Project } from "@/lib/site";

/** Muted looping clip that only plays while on screen (and never for reduced motion). */
function InViewVideo({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

/** Three tilted phones for mobile apps, instead of a screenshot of a store page. */
function PhoneFan({ project }: { project: Project }) {
  const screens = project.screens ?? [];
  const slots = [
    { rot: -9, x: "-62%", y: "8%", z: 1, scale: 0.86, hover: "group-hover:-translate-x-3 group-hover:-rotate-[13deg]" },
    { rot: 0, x: "0%", y: "0%", z: 3, scale: 1, hover: "group-hover:-translate-y-2" },
    { rot: 9, x: "62%", y: "8%", z: 1, scale: 0.86, hover: "group-hover:translate-x-3 group-hover:rotate-[13deg]" },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(120%_90%_at_50%_0%,color-mix(in_oklab,var(--accent)_38%,transparent),transparent_70%)]">
      <div className="absolute inset-x-0 top-[9%] bottom-[-34%] flex items-start justify-center">
        {slots.map((slot, i) => {
          const src = screens[i];
          if (!src) return null;
          const isCentreVideo = i === 1 && project.video;
          return (
            <div
              key={src}
              className="absolute top-0 h-full"
              style={{ zIndex: slot.z, transform: `translateX(${slot.x}) translateY(${slot.y})` }}
            >
              <div
                className={`relative aspect-[9/19.5] h-full overflow-hidden rounded-[20px] border-[3px] border-neutral-900 bg-neutral-900 shadow-[0_18px_40px_rgba(0,0,0,0.45)] ring-1 ring-white/10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${slot.hover}`}
                style={{ transform: `rotate(${slot.rot}deg) scale(${slot.scale})` }}
              >
                {isCentreVideo ? (
                  <InViewVideo src={project.video!} poster={src} />
                ) : (
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="220px"
                    className="object-cover object-top"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Cover image that cross-fades through the project's gallery while hovered. */
function GalleryCover({ project, hovered, sizes }: { project: Project; hovered: boolean; sizes: string }) {
  const frames = [project.cover ?? project.images[0]?.src, ...(project.gallery ?? [])].filter(Boolean) as string[];
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!hovered || frames.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // first swap comes quickly so the hover feels responsive, then a steady cycle
    let id: ReturnType<typeof setInterval> | undefined;
    const first = setTimeout(() => {
      setTick((t) => t + 1);
      id = setInterval(() => setTick((t) => t + 1), 1300);
    }, 250);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      setTimeout(() => setTick(0), 0);
    };
  }, [hovered, frames.length]);
  const idx = hovered ? tick % frames.length : 0;
  return (
    <>
      {frames.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt={i === 0 ? `${project.title} screenshot` : ""}
          fill
          sizes={sizes}
          className={`object-cover transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] ${
            i === idx ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </>
  );
}

export function ProjectCard({
  project,
  index = 0,
}: {
  project: Project;
  index?: number;
}) {
  const isComingSoon = project.status === "coming-soon";
  const featured = !!project.featured;
  const indexLabel = String(index + 1).padStart(2, "0");
  const [hovered, setHovered] = useState(false);
  const sizes = featured
    ? "(max-width: 640px) 100vw, 50vw"
    : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw";

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      onPointerEnter={() => {
        playHoverTick();
        setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      data-scramble-trigger
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background-raised transition-colors duration-300 ${
        isComingSoon ? "opacity-60" : "hover:border-accent/60"
      }`}
    >
      <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`${project.title} case study`}
        className={`relative block w-full overflow-hidden border-b border-border/70 bg-background ${
          featured ? "aspect-[16/10] lg:aspect-[16/9]" : "aspect-[16/10]"
        }`}
      >
        {project.screens?.length ? (
          <PhoneFan project={project} />
        ) : (
          <GalleryCover project={project} hovered={hovered} sizes={sizes} />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 transition-opacity duration-300 group-hover:opacity-70" />

        {isComingSoon && (
          <span className="absolute bottom-3 right-3.5 rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-white/80 backdrop-blur-sm">
            Coming soon
          </span>
        )}
      </Link>
      </ViewTransition>

      <div className={`flex flex-1 flex-col justify-between ${featured ? "p-6 sm:p-7" : "p-5 sm:p-6"}`}>
        <Link href={`/projects/${project.slug}`} className="block">
          <p className="text-sm text-muted">
            <span className="tabular-nums text-muted/70">{indexLabel}</span>
            <span className="mx-2 text-muted/40">/</span>
            {project.category}
          </p>
          <ViewTransition name={`title-${project.slug}`} share="morph-text" default="none">
            <h3
              className={`mt-2 w-fit font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent ${
                featured ? "text-2xl sm:text-[28px]" : "text-xl"
              }`}
            >
              {project.title}
            </h3>
          </ViewTransition>
          {project.highlight && (
            <p className="mt-1.5 text-sm text-foreground/75">{project.highlight}</p>
          )}
          <p className={`mt-3 text-sm leading-relaxed text-muted ${featured ? "sm:text-[15px]" : ""}`}>
            {project.description}
          </p>
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-t border-border/70 pt-4">
          <p className="text-xs text-muted">{project.tags.join(" · ")}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link
              href={`/projects/${project.slug}`}
              className="group/l inline-flex items-center gap-1 font-medium text-foreground"
            >
              <span className="underline decoration-border underline-offset-4 transition-colors group-hover/l:decoration-accent">
                Case study
              </span>
            </Link>
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-muted transition-colors hover:text-foreground"
              >
                {link.label}
                <ArrowUpRightIcon className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function ProjectListItem({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const coverImage = project.images[0];
  const indexLabel = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        delay: Math.min(index, 4) * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={() => {
        playHoverTick();
        setIsHovered(true);
      }}
      onMouseLeave={() => setIsHovered(false)}
      data-scramble-trigger
      className="group relative border-t border-border/80 first:border-t-0"
    >
      <div className="relative flex flex-col gap-6 py-7 md:flex-row md:items-center md:py-9">
        {/* Left-side 16:9 thumbnail (like portfolio.kzf-dev.com) */}
        <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
        <Link
          href={`/projects/${project.slug}`}
          className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-border/70 bg-background-raised md:w-52 lg:w-64"
        >
          <motion.div
            className="absolute inset-0"
            animate={{ scale: isHovered ? 1.04 : 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {coverImage && (
              <Image
                src={coverImage}
                alt={project.title}
                fill
                sizes="(max-width: 768px) 100vw, 256px"
                style={{
                  filter: isHovered
                    ? "grayscale(0%) brightness(1)"
                    : "grayscale(30%) brightness(0.9)",
                }}
                className="object-cover transition-[filter] duration-500"
              />
            )}
          </motion.div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <span className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[10px] tracking-[0.18em] text-white/80">
            {indexLabel}
          </span>
        </Link>
        </ViewTransition>

        {/* Middle + Right columns */}
        <div className="flex flex-1 flex-col justify-between gap-5 md:flex-row md:items-center">
          <Link href={`/projects/${project.slug}`} className="block flex-1">
            <motion.h3
              animate={{ x: isHovered ? 12 : 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="text-2xl font-[450] tracking-tight text-foreground transition-colors group-hover:text-accent md:text-3xl lg:text-4xl"
            >
              {project.title}
            </motion.h3>

            <motion.p
              animate={{ x: isHovered ? 12 : 0 }}
              transition={{
                duration: 0.4,
                delay: 0.03,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-2 max-w-xl text-sm leading-relaxed text-muted"
            >
              {project.description}
            </motion.p>

            <motion.div
              animate={{ x: isHovered ? 12 : 0 }}
              transition={{
                duration: 0.4,
                delay: 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-4 flex flex-wrap gap-2"
            >
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-muted"
                >
                  {tag}
                </span>
              ))}
            </motion.div>
          </Link>

          {/* Right side: category + external link + rotating circular arrow button */}
          <div className="flex items-center justify-between gap-5 md:justify-end">
            <div className="flex flex-col items-start md:items-end">
              <span className="text-sm text-muted">{project.category}</span>
              {project.links[0] && (
                <a
                  href={project.links[0].href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-sm text-muted/80 transition-colors hover:text-foreground"
                >
                  {project.links[0].label}
                  <ArrowUpRightIcon className="h-3 w-3" />
                </a>
              )}
            </div>

            <Link
              href={`/projects/${project.slug}`}
              aria-label={`View ${project.title}`}
            >
              <motion.div
                animate={{
                  rotate: isHovered ? 45 : 0,
                  scale: isHovered ? 1.1 : 1,
                }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border text-muted transition-colors group-hover:border-accent/60 group-hover:text-foreground"
              >
                <ArrowUpRightIcon className="h-4 w-4" />
              </motion.div>
            </Link>
          </div>
        </div>

        {/* Bottom animated gradient line on hover */}
        <motion.div
          className="pointer-events-none absolute bottom-0 left-0 h-px bg-gradient-to-r from-accent/70 via-purple-500/50 to-transparent"
          initial={{ width: "0%" }}
          animate={{ width: isHovered ? "100%" : "0%" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.article>
  );
}

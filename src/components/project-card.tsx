"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { ScrambleText } from "@/components/scramble-text";
import { playClickPop, playHoverTick } from "@/lib/audio";
import type { Project } from "@/lib/site";

export function ProjectCard({
  project,
  index = 0,
}: {
  project: Project;
  index?: number;
}) {
  const isComingSoon = project.status === "coming-soon";
  const coverImage = project.images[0];
  const indexLabel = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      onPointerEnter={playHoverTick}
      data-scramble-trigger
      className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background-raised transition-colors duration-300 ${
        isComingSoon ? "opacity-60" : "hover:border-accent/60"
      }`}
    >
      {/* Top 16:10 visual cover showcase */}
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-border/70 bg-background"
      >
        {coverImage && (
          <Image
            src={coverImage}
            alt={project.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/10 transition-opacity duration-300 group-hover:opacity-80" />

        {/* Top overlay bar: index + category pill on left, arrow button on right */}
        <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-white/90 backdrop-blur-md">
            <span className="text-accent">{indexLabel}</span>
            <span className="opacity-40">·</span>
            <ScrambleText text={project.category} scrambleOnView />
          </span>

          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent">
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </span>
        </div>

        {isComingSoon && (
          <span className="absolute bottom-3 right-3.5 rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-white/80 backdrop-blur-sm">
            Coming soon
          </span>
        )}
      </Link>

      {/* Card content */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <Link href={`/projects/${project.slug}`} className="block">
          <h3 className="text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-xl">
            {project.title}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
            {project.description}
          </p>
        </Link>

        <div className="mt-5">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border/80 bg-background px-2.5 py-0.5 font-mono text-[10px] text-muted"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:text-accent"
            >
              <ScrambleText text="Case study" />
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-foreground"
                >
                  <ScrambleText text={link.label} />
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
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
                  className="rounded-full border border-border/90 bg-background-raised px-2.5 py-1 font-mono text-[10px] tracking-wider text-muted"
                >
                  {tag}
                </span>
              ))}
            </motion.div>
          </Link>

          {/* Right side: category + external link + rotating circular arrow button */}
          <div className="flex items-center justify-between gap-5 md:justify-end">
            <div className="flex flex-col items-start md:items-end">
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted">
                <ScrambleText text={project.category} />
              </span>
              {project.links[0] && (
                <a
                  href={project.links[0].href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted/80 transition-colors hover:text-accent"
                >
                  <ScrambleText text={project.links[0].label} />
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

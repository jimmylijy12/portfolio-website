"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, ViewTransition } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { playHoverTick } from "@/lib/audio";
import type { Project } from "@/lib/site";

/** "PlateScan: AI Calorie Counter" -> "PlateScan". The full App Store name stays on the case study. */
export function shortName(project: Project) {
  return project.title.split(":")[0];
}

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
      className="absolute inset-0 h-full w-full object-cover object-top"
    />
  );
}

function ProjectLinks({ project, className = "" }: { project: Project; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm ${className}`}>
      <Link
        href={`/projects/${project.slug}`}
        className="group/l inline-flex items-center gap-1 font-medium text-foreground"
      >
        Case study
        <span aria-hidden="true" className="transition-transform group-hover/l:translate-x-0.5">
          &rarr;
        </span>
      </Link>
      {project.links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-muted transition-colors hover:text-foreground"
        >
          {link.label}
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </a>
      ))}
    </div>
  );
}

/** Real screens side by side, untilted: what you'd see holding the phone. */
function PhoneScreens({ project }: { project: Project }) {
  const screens = project.screens ?? [];
  return (
    <div className="grid grid-cols-3 items-start gap-3 sm:gap-4">
      {screens.slice(0, 3).map((src, i) => (
        <div
          key={src}
          className={`relative aspect-[9/19.5] overflow-hidden rounded-[18px] border border-border bg-background sm:rounded-[22px] ${
            i === 1 ? "" : "mt-6 sm:mt-10"
          }`}
        >
          {i === 1 && project.video ? (
            <InViewVideo src={project.video} poster={src} />
          ) : (
            <Image
              src={src}
              alt={i === 0 ? `${shortName(project)} screens` : ""}
              fill
              sizes="(max-width: 1024px) 30vw, 200px"
              className="object-cover object-top"
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** One of the two lead projects: large real media beside a short, factual write-up. */
export function FeaturedProject({ project, flip = false }: { project: Project; flip?: boolean }) {
  const cover = project.cover ?? project.images[0]?.src;
  return (
    <article
      className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
      onPointerEnter={playHoverTick}
    >
      <div className={`lg:col-span-5 ${flip ? "lg:order-2" : ""}`}>
        <p className="text-sm text-muted">{project.category}</p>
        <ViewTransition name={`title-${project.slug}`} share="morph-text" default="none">
          <h3 className="mt-2 w-fit text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-accent">
              {shortName(project)}
            </Link>
          </h3>
        </ViewTransition>
        <p className="mt-4 text-base leading-relaxed text-foreground/80">{project.description}</p>
        {project.keyFacts && (
          <ul className="mt-6 flex flex-col border-t border-border">
            {project.keyFacts.map((fact) => (
              <li key={fact} className="border-b border-border py-2.5 text-sm text-foreground/90">
                {fact}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-muted">{(project.stack ?? project.tags).slice(0, 5).join(" · ")}</p>
        <ProjectLinks project={project} className="mt-6" />
      </div>

      <div className={`lg:col-span-7 ${flip ? "lg:order-1" : ""}`}>
        <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
          <Link
            href={`/projects/${project.slug}`}
            aria-label={`${shortName(project)} case study`}
            className="block rounded-2xl border border-border bg-background-raised p-4 transition-colors hover:border-accent/50 sm:p-6"
          >
            {project.screens?.length ? (
              <PhoneScreens project={project} />
            ) : (
              cover && (
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border">
                  <Image
                    src={cover}
                    alt={`${shortName(project)} screenshot`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 640px"
                    className="object-cover object-left-top"
                  />
                </div>
              )
            )}
          </Link>
        </ViewTransition>
      </div>
    </article>
  );
}

/** Compact index row for the rest of the work. */
export function ProjectRow({ project }: { project: Project }) {
  const cover = project.cover ?? project.images[0]?.src;
  return (
    <li
      className="group grid gap-4 border-t border-border py-6 sm:grid-cols-[10rem_1fr] sm:gap-6 lg:grid-cols-[10rem_1fr_15rem]"
      onPointerEnter={playHoverTick}
    >
      <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
        <Link
          href={`/projects/${project.slug}`}
          aria-label={`${shortName(project)} case study`}
          className="relative block aspect-[16/10] overflow-hidden rounded-lg border border-border bg-background-raised"
        >
          {cover && (
            <Image
              src={cover}
              alt=""
              fill
              sizes="160px"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
            />
          )}
        </Link>
      </ViewTransition>

      <div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <ViewTransition name={`title-${project.slug}`} share="morph-text" default="none">
            <h3 className="w-fit text-xl font-semibold tracking-tight text-foreground">
              <Link href={`/projects/${project.slug}`} className="transition-colors group-hover:text-accent">
                {shortName(project)}
              </Link>
            </h3>
          </ViewTransition>
          <span className="text-sm text-muted">{project.category}</span>
        </div>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{project.description}</p>
      </div>

      <div className="flex flex-col gap-3 sm:col-start-2 lg:col-start-auto">
        {project.highlight && <p className="text-sm text-foreground/85">{project.highlight}</p>}
        <ProjectLinks project={project} />
      </div>
    </li>
  );
}

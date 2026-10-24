"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ProjectCard, ProjectListItem } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { playClickPop, playHoverTick } from "@/lib/audio";
import { useIsPreview } from "@/lib/preview-context";
import { projects } from "@/lib/site";

type ViewMode = "gallery" | "list";

export function Projects() {
  const [viewMode, setViewMode] = useState<ViewMode>("gallery");
  const isPreview = useIsPreview();

  return (
    <section
      id={isPreview ? undefined : "projects"}
      className={`mx-auto w-full max-w-[1920px] px-3 sm:px-5 lg:px-6 xl:px-8 ${
        isPreview ? "py-10" : "py-28 sm:py-36"
      }`}
    >
      <Reveal>
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              <ScrambleText text="02 / Projects" scrambleOnView />
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Things I&apos;ve built
            </h2>
          </div>

          {/* Dual-mode Gallery / List segmented toggle */}
          <div
            role="tablist"
            aria-label="Project view mode"
            className="relative inline-flex w-fit items-center gap-1 rounded-full border border-border bg-background-raised p-1"
          >
            {(
              [
                {
                  id: "gallery",
                  label: "Gallery",
                  icon: (
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <rect x="0" y="0" width="5" height="5" rx="1" />
                      <rect x="7" y="0" width="5" height="5" rx="1" />
                      <rect x="0" y="7" width="5" height="5" rx="1" />
                      <rect x="7" y="7" width="5" height="5" rx="1" />
                    </svg>
                  ),
                },
                {
                  id: "list",
                  label: "List",
                  icon: (
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 12 12"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <rect x="0" y="1" width="12" height="1.6" rx="0.8" />
                      <rect x="0" y="5.2" width="12" height="1.6" rx="0.8" />
                      <rect x="0" y="9.4" width="12" height="1.6" rx="0.8" />
                    </svg>
                  ),
                },
              ] as const
            ).map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onPointerEnter={playHoverTick}
                  onClick={() => {
                    playClickPop();
                    setViewMode(tab.id);
                  }}
                  className={`relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors duration-200 ${
                    active
                      ? "text-background"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={
                        isPreview
                          ? "projects-view-pill-preview"
                          : "projects-view-pill"
                      }
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-foreground"
                    />
                  )}
                  {tab.icon}
                  <ScrambleText text={tab.label} />
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <AnimatePresence mode="wait">
        {viewMode === "gallery" ? (
          <motion.div
            key="gallery"
            initial={isPreview ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className={`mt-12 grid gap-6 xl:gap-7 ${
              isPreview
                ? "grid-cols-3"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {projects.map((project, idx) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={idx}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={isPreview ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="mt-12 flex flex-col border-b border-border/80"
          >
            {projects.map((project, idx) => (
              <ProjectListItem
                key={project.slug}
                project={project}
                index={idx}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

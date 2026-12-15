"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ProjectCard, ProjectListItem } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { playClickPop, playHoverTick } from "@/lib/audio";
import { projects as allProjects } from "@/lib/site";

// Featured projects lead the grid (stable order otherwise).
const projects = [...allProjects].sort(
  (a, b) => Number(!!b.featured) - Number(!!a.featured),
);

type ViewMode = "gallery" | "list";

export function Projects() {
  const [viewMode, setViewMode] = useState<ViewMode>("gallery");

  return (
    <section
      id="projects"
      className="w-full scroll-mt-16 border-t border-border/70 px-6 py-24 sm:px-10 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <SectionHeading index="02" title="Things I've built" />
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                Six projects, all shipped: two on the App Store, two live on the
                web, two games on itch.io.
              </p>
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
                    className={`relative z-10 inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] transition-colors duration-200 ${
                      active
                        ? "text-background"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="projects-view-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-full bg-foreground"
                      />
                    )}
                    {tab.icon}
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {viewMode === "gallery" ? (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6"
            >
              {projects.map((project, idx) => (
                <div
                  key={project.slug}
                  className={
                    project.featured ? "lg:col-span-3" : "lg:col-span-2"
                  }
                >
                  <ProjectCard project={project} index={idx} />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 16 }}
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
      </div>
    </section>
  );
}

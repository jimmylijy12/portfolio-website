"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/icons";
import type { Project } from "@/lib/site";

export function ProjectCard({ project }: { project: Project }) {
  const isComingSoon = project.status === "coming-soon";

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`group relative flex h-full flex-col justify-between rounded-2xl border border-border bg-background-raised p-6 transition-colors ${
        isComingSoon ? "opacity-60" : "hover:border-accent/60"
      }`}
    >
      <Link href={`/projects/${project.slug}`} className="block">
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-accent">
            {project.category}
          </p>
          {isComingSoon && (
            <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
              Coming soon
            </span>
          )}
        </div>
        <h3 className="mt-3 text-xl font-semibold text-foreground group-hover:text-accent">
          {project.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">{project.description}</p>
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-background px-2.5 py-1 text-[11px] text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 text-sm text-foreground underline-offset-4 hover:underline"
          >
            Details
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              {link.label}
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

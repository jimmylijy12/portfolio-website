"use client";

import { useRef } from "react";
import { ArrowUpRightIcon, GithubIcon, LinkedinIcon, MailIcon } from "@/components/icons";
import { ContactParticles } from "@/components/contact-particles";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { useIsPreview } from "@/lib/preview-context";
import { site } from "@/lib/site";

const links = [
  { label: "Email", href: `mailto:${site.email}`, icon: MailIcon },
  { label: "GitHub", href: site.github, icon: GithubIcon },
  { label: "LinkedIn", href: site.linkedin, icon: LinkedinIcon },
];

export function Footer() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const isPreview = useIsPreview();

  return (
    <footer
      ref={sectionRef}
      className="relative flex w-full flex-col items-center overflow-hidden"
    >
      <ContactParticles containerRef={sectionRef} stageRef={stageRef} />

      {/* Progressive Particle Transition Runway between Skills and Contact */}
      {!isPreview && (
        <div
          aria-hidden="true"
          className="pointer-events-none relative h-48 w-full sm:h-64 lg:h-80"
        />
      )}

      <div
        id={isPreview ? undefined : "contact"}
        ref={stageRef}
        className={`relative flex w-full flex-col items-center justify-center px-6 py-28 ${
          isPreview ? "min-h-[740px]" : "min-h-[90svh]"
        }`}
      >
        <Reveal className="relative flex flex-col items-center text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            <ScrambleText text="Contact" scrambleOnView />
          </p>
          <h2 className="mt-4 text-4xl font-[450] text-foreground sm:text-5xl text-balance">
            Let&apos;s build something.
          </h2>
          <p className="mt-4 max-w-sm text-muted">
            Always up for talking about a project, an opportunity, or just what we&apos;re each
            building right now.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {links.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel={href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                <Icon className="h-4 w-4" />
                <ScrambleText text={label} />
                <ArrowUpRightIcon className="h-3.5 w-3.5 text-muted" />
              </a>
            ))}
          </div>
        </Reveal>

        <p className="relative mt-24 text-center text-xs text-muted">
          © {new Date().getFullYear()} {site.name}. Built with Next.js, GSAP, and Framer Motion.
        </p>
      </div>
    </footer>
  );
}

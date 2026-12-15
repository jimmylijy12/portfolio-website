"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRightIcon, GithubIcon, LinkedinIcon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { BEST_SCORE_KEY } from "@/lib/game-score";
import { playClickPop, playHoverTick } from "@/lib/audio";
import { site } from "@/lib/site";

const links = [
  { label: "GitHub", href: site.github, icon: GithubIcon },
  { label: "LinkedIn", href: site.linkedin, icon: LinkedinIcon },
];

export function Footer({ hasResume = false }: { hasResume?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  const [best, setBest] = useState<number | null>(null);

  // Client-only values (local time, the visitor's best game score) are read
  // after mount so the server HTML and the first client render match.
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-SG", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Singapore",
    });
    const tick = () => setTime(fmt.format(new Date()));
    const readBest = () => {
      const v = Number(window.localStorage.getItem(BEST_SCORE_KEY));
      setBest(Number.isFinite(v) && v > 0 ? v : null);
    };
    const first = window.setTimeout(() => {
      tick();
      readBest();
    }, 0);
    const id = window.setInterval(tick, 30_000);
    window.addEventListener("storage", readBest);
    window.addEventListener("best-score", readBest);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
      window.removeEventListener("storage", readBest);
      window.removeEventListener("best-score", readBest);
    };
  }, []);

  const copyEmail = () => {
    playClickPop();
    navigator.clipboard?.writeText(site.email).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <footer
      id="contact"
      className="w-full scroll-mt-16 border-t border-border/70 px-6 sm:px-10"
    >
      <div className="mx-auto w-full max-w-6xl pt-24 pb-20 sm:pt-32 sm:pb-10">
        <SectionHeading index="04" title="Get in touch" />
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
          Internships, a project you want built, or feedback on one of mine.
          Email is the fastest way to reach me.
        </p>

        <button
          type="button"
          onClick={copyEmail}
          onPointerEnter={playHoverTick}
          className="group mt-12 block max-w-full cursor-pointer text-left"
          aria-label={`Copy ${site.email}`}
        >
          <span className="block break-all text-[clamp(1.9rem,6.2vw,4.75rem)] font-medium leading-[1.05] tracking-[-0.03em] text-foreground transition-colors group-hover:text-accent">
            {site.email}
          </span>
          <span className="mt-3 block text-sm text-muted" aria-live="polite">
            {copied ? (
              "Copied to your clipboard."
            ) : (
              <>
                <span className="pointer-coarse:hidden">Click to copy</span>
                <span className="hidden pointer-coarse:inline">Tap to copy</span>
              </>
            )}
          </span>
        </button>

        <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
          <a
            href={`mailto:${site.email}`}
            className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-accent"
          >
            Open in your mail app
          </a>
          {links.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-foreground"
            >
              <Icon className="h-4 w-4" />
              {label}
              <ArrowUpRightIcon className="h-3 w-3" />
            </a>
          ))}
          {hasResume && (
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-muted transition-colors hover:text-foreground"
            >
              Résumé
              <ArrowUpRightIcon className="h-3 w-3" />
            </a>
          )}
        </div>

        <dl className="mt-20 grid gap-6 border-t border-border pt-8 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">Based in</dt>
            <dd className="mt-1 text-foreground">
              Singapore
              {time && (
                <span className="text-muted">
                  {" "}
                  · <span className="tabular-nums">{time}</span> now
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Currently</dt>
            <dd className="mt-1 text-foreground">
              Building a chatbot with Developer Group @ NUS
            </dd>
          </div>
          <div>
            <dt className="text-muted">Your best at breaking my name</dt>
            <dd className="mt-1 text-foreground">
              {best !== null ? (
                <span className="tabular-nums">{best}% destroyed</span>
              ) : (
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById("top")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="underline decoration-border underline-offset-4 hover:decoration-accent"
                >
                  Not attempted yet
                </a>
              )}
            </dd>
          </div>
        </dl>

        <p className="mt-16 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>Last updated {site.updated}</span>
          <span aria-hidden="true">·</span>
          <Link
            href="/colophon"
            className="underline decoration-border underline-offset-4 hover:text-foreground"
          >
            How this site is built
          </Link>
        </p>
      </div>
    </footer>
  );
}

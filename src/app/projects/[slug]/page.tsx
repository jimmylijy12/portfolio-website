import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRightIcon } from "@/components/icons";
import { MomoGameEmbed } from "@/components/momo-game-embed";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { TechBadge } from "@/components/tech-badge";
import { getProject, projects } from "@/lib/site";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.title} · Li Junyu`,
    description: project.description,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const isComingSoon = project.status === "coming-soon";

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-28 pt-32 sm:pt-40">
      <Reveal>
        <Link
          href="/#projects"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
        >
          <span>&larr;</span>
          <ScrambleText text="Back to projects" />
        </Link>
      </Reveal>

      <Reveal delay={0.05} className="mt-8">
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            <ScrambleText text={project.category} scrambleOnView />
          </p>
          {isComingSoon && (
            <span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 text-[10px] uppercase tracking-wide text-muted">
              Coming soon
            </span>
          )}
        </div>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {project.title}
        </h1>

        <div className="mt-5 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {project.stack
              ? project.stack.map((name) => <TechBadge key={name} name={name} />)
              : project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-background-raised px-2.5 py-1 text-[11px] text-muted"
                  >
                    {tag}
                  </span>
                ))}
          </div>
          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-foreground underline-offset-4 hover:underline"
                >
                  <ScrambleText text={link.label} />
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      </Reveal>

      {project.slug === "momo-the-curse" ? (
        <Reveal delay={0.1}>
          <MomoGameEmbed />
        </Reveal>
      ) : (
        project.images.length > 0 && (
          <Reveal delay={0.1} className="mt-10 flex flex-col gap-4">
            {project.images.map((image) => (
              <div
                key={image.src}
                className="overflow-hidden rounded-2xl border border-border bg-background-raised"
              >
                <Image
                  src={image.src}
                  alt={`${project.title} screenshot`}
                  width={image.width}
                  height={image.height}
                  priority
                  className="h-auto w-full"
                />
              </div>
            ))}
          </Reveal>
        )
      )}

      {project.writeup ? (
        <Reveal delay={0.1} className="mt-14 flex flex-col gap-10">
          {project.writeup.map((section, i) => (
            <div key={i} className="flex flex-col gap-4">
              {section.level === 3 ? (
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  {section.heading}
                </h3>
              ) : (
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                  {section.heading}
                </h2>
              )}
              {section.image && section.image.position !== "after" && (
                <div
                  className={`overflow-hidden rounded-xl border border-border bg-background-raised ${
                    section.image.compact ? "mx-auto w-full max-w-[280px] sm:max-w-xs" : ""
                  }`}
                >
                  <Image
                    src={section.image.src}
                    alt={section.image.alt}
                    width={section.image.width}
                    height={section.image.height}
                    className="h-auto w-full"
                  />
                </div>
              )}
              {section.callout && (
                <div className="rounded-xl bg-background-raised px-5 py-4">
                  <p className="text-sm font-semibold text-foreground">{section.callout.title}</p>
                  <ul className="mt-3 flex flex-col gap-2.5">
                    {section.callout.items.map((item, k) => (
                      <li key={k} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {section.body.map((paragraph, j) => (
                <p key={j} className="text-base leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
              {section.image && section.image.position === "after" && (
                <div
                  className={`overflow-hidden rounded-xl border border-border bg-background-raised ${
                    section.image.compact ? "mx-auto w-full max-w-[280px] sm:max-w-xs" : ""
                  }`}
                >
                  <Image
                    src={section.image.src}
                    alt={section.image.alt}
                    width={section.image.width}
                    height={section.image.height}
                    className="h-auto w-full"
                  />
                </div>
              )}
              {section.table && (
                <div className="mt-1 overflow-x-auto rounded-xl border border-border">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-background-raised">
                        {section.table.headers.map((header) => (
                          <th
                            key={header}
                            className="border-b border-border px-4 py-2.5 font-medium text-foreground"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, r) => (
                        <tr key={r} className="border-b border-border last:border-0">
                          {row.map((cell, c) => (
                            <td key={c} className="px-4 py-2.5 align-top text-muted">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </Reveal>
      ) : (
        <Reveal delay={0.1} className="mt-12 flex flex-col gap-5">
          {project.longDescription.map((paragraph, i) => (
            <p key={i} className="text-base leading-relaxed text-muted">
              {paragraph}
            </p>
          ))}
        </Reveal>
      )}
    </main>
  );
}

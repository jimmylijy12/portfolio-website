import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { MomoGameEmbed } from "@/components/momo-game-embed";
import { TechBadge } from "@/components/tech-badge";
import { JsonLd } from "@/components/json-ld";
import { getProject, projects, site } from "@/lib/site";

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
  const description = project.summary ?? project.description;
  return {
    title: `${project.title} · Li Junyu`,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} · Li Junyu`,
      description,
      url: `/projects/${project.slug}`,
      siteName: "Li Junyu",
      type: "article",
    },
    twitter: { card: "summary_large_image" },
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

  const index = projects.findIndex((p) => p.slug === project.slug);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const toc = (project.writeup ?? [])
    .filter((section) => section.level !== 3)
    .map((section) => ({
      id: slugify(section.heading),
      heading: section.heading,
    }));

  return (
    <div className="relative mx-auto w-full max-w-6xl px-6 pb-28 pt-32 sm:pt-40">
      {toc.length > 3 && (
        <nav
          aria-label="On this page"
          className="absolute inset-y-0 left-0 hidden w-40 pt-[26rem] xl:block"
        >
          <div className="sticky top-28">
            <p className="text-xs font-medium text-foreground">On this page</p>
            <ol className="mt-3 flex flex-col gap-2 border-l border-border">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="-ml-px block border-l border-transparent pl-3 text-[13px] leading-snug text-muted transition-colors hover:border-foreground hover:text-foreground"
                  >
                    {item.heading}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary ?? project.description,
          url: `${site.url}/projects/${project.slug}`,
          genre: project.category,
          keywords: (project.stack ?? project.tags).join(", "),
          author: { "@type": "Person", name: site.name, url: site.url },
        }}
      />
      <main className="mx-auto w-full max-w-3xl">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
        >
          <span>&larr;</span>
          All projects
        </Link>

        <header className="mt-8">
          <p className="text-sm text-muted">
            {project.category}
            {isComingSoon && (
              <span className="ml-2 text-muted/70">· Coming soon</span>
            )}
          </p>
          <ViewTransition name={`title-${project.slug}`} share="morph-text" default="none">
            <h1 className="mt-2 w-fit text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              {project.title}
            </h1>
          </ViewTransition>
          {project.summary && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/85 sm:text-xl">
              {project.summary}
            </p>
          )}

          {project.facts && (
            <dl className="mt-8 grid grid-cols-1 gap-x-8 border-y border-border sm:grid-cols-2">
              {project.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="flex gap-4 border-b border-border py-3 last:border-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-0"
                >
                  <dt className="w-20 shrink-0 text-sm text-muted">
                    {fact.label}
                  </dt>
                  <dd className="text-sm text-foreground">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-6 flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {project.stack
                ? project.stack.map((name) => (
                    <TechBadge key={name} name={name} />
                  ))
                : project.tags.map((tag) => (
                    <span key={tag} className="text-xs text-muted">
                      {tag}
                    </span>
                  ))}
            </div>
            {project.links.length > 0 && (
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                {project.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-accent"
                  >
                    {link.label}
                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </header>

        {project.slug === "momo-the-curse" ? (
          <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
            <div>
              <MomoGameEmbed />
            </div>
          </ViewTransition>
        ) : (
          project.images.length > 0 && (
            <div className="mt-10 flex flex-col gap-4">
              {project.images.map((image, i) => {
                const frame = (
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
                );
                // The first image is where the homepage card's cover lands.
                return i === 0 ? (
                  <ViewTransition key={image.src} name={`cover-${project.slug}`} share="morph" default="none">
                    {frame}
                  </ViewTransition>
                ) : (
                  frame
                );
              })}
            </div>
          )
        )}

        {project.writeup ? (
          <div className="mt-14 flex flex-col gap-10">
            {project.writeup.map((section, i) => (
              <div key={i} className="flex flex-col gap-4">
                {section.level === 3 ? (
                  <h3 className="text-lg font-semibold tracking-tight text-foreground">
                    {section.heading}
                  </h3>
                ) : (
                  <h2
                    id={slugify(section.heading)}
                    className="scroll-mt-28 text-2xl font-semibold tracking-tight text-foreground"
                  >
                    {section.heading}
                  </h2>
                )}
                {section.image && section.image.position !== "after" && (
                  <div
                    className={`overflow-hidden rounded-xl border border-border bg-background-raised ${
                      section.image.compact
                        ? "mx-auto w-full max-w-[280px] sm:max-w-xs"
                        : ""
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
                {section.body.map((paragraph, j) => (
                  <p key={j} className="text-base leading-relaxed text-muted">
                    {paragraph}
                  </p>
                ))}
                {section.callout && (
                  <div className="rounded-xl bg-background-raised px-5 py-4">
                    <p className="text-sm font-semibold text-foreground">
                      {section.callout.title}
                    </p>
                    <ul className="mt-3 flex flex-col gap-2.5">
                      {section.callout.items.map((item, k) => (
                        <li
                          key={k}
                          className="flex gap-2.5 text-sm leading-relaxed text-muted"
                        >
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {section.image && section.image.position === "after" && (
                  <div
                    className={`overflow-hidden rounded-xl border border-border bg-background-raised ${
                      section.image.compact
                        ? "mx-auto w-full max-w-[280px] sm:max-w-xs"
                        : ""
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
                          <tr
                            key={r}
                            className="border-b border-border last:border-0"
                          >
                            {row.map((cell, c) => (
                              <td
                                key={c}
                                className="px-4 py-2.5 align-top text-muted"
                              >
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
          </div>
        ) : (
          <div className="mt-12 flex flex-col gap-5">
            {project.longDescription.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </div>
        )}

        <nav
          aria-label="More projects"
          className="mt-20 grid grid-cols-2 gap-4 border-t border-border pt-8"
        >
          <Link
            href={`/projects/${prev.slug}`}
            className="group flex flex-col gap-1"
          >
            <span className="text-sm text-muted">&larr; Previous</span>
            <span className="font-medium text-foreground transition-colors group-hover:text-accent">
              {prev.title}
            </span>
          </Link>
          <Link
            href={`/projects/${next.slug}`}
            className="group flex flex-col items-end gap-1 text-right"
          >
            <span className="text-sm text-muted">Next &rarr;</span>
            <span className="font-medium text-foreground transition-colors group-hover:text-accent">
              {next.title}
            </span>
          </Link>
        </nav>
      </main>
    </div>
  );
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

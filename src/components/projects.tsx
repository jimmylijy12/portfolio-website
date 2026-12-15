import { FeaturedProject, ProjectRow } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { projects as allProjects } from "@/lib/site";

// Reviewers look closely at two or three projects, so the layout is uneven on
// purpose: the two strongest get room, the rest are a compact index.
const FEATURED_ORDER = ["platescan", "hivemind"];
const featured = FEATURED_ORDER.map((slug) => allProjects.find((p) => p.slug === slug)).filter(
  (p): p is (typeof allProjects)[number] => Boolean(p),
);
const rest = allProjects.filter((p) => !FEATURED_ORDER.includes(p.slug));

export function Projects() {
  return (
    <section
      id="projects"
      className="w-full scroll-mt-16 border-t border-border/70 px-6 py-24 sm:px-10 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <SectionHeading index="02" title="Things I've built" />
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
          Six projects, all shipped: two on the App Store, two live on the web, two games on
          itch.io.
        </p>

        <div className="mt-14 flex flex-col gap-20 sm:gap-24">
          {featured.map((project, i) => (
            <FeaturedProject key={project.slug} project={project} flip={i % 2 === 1} />
          ))}
        </div>

        <h3 className="mt-24 text-lg font-semibold tracking-tight text-foreground">More projects</h3>
        <ul className="mt-4 border-b border-border">
          {rest.map((project) => (
            <ProjectRow key={project.slug} project={project} />
          ))}
        </ul>
      </div>
    </section>
  );
}

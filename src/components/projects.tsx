import { ProjectCard } from "@/components/project-card";
import { Reveal, RevealStagger } from "@/components/reveal";
import { projects } from "@/lib/site";

export function Projects() {
  return (
    <section id="projects" className="mx-auto w-full max-w-5xl px-6 py-28 sm:py-36">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Projects</p>
        <h2 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">
          Things I&apos;ve built
        </h2>
      </Reveal>

      <RevealStagger
        className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2"
        stagger={0.08}
      >
        {projects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </RevealStagger>
    </section>
  );
}

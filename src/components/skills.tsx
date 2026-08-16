import { Reveal, RevealStagger } from "@/components/reveal";
import { TechBadge } from "@/components/tech-badge";
import { skills } from "@/lib/site";

export function Skills() {
  return (
    <section id="skills" className="mx-auto w-full max-w-5xl px-6 py-28 sm:py-36">
      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Capabilities</p>
        <h2 className="mt-4 text-3xl font-semibold text-foreground sm:text-4xl">
          Technical specifications
        </h2>
      </Reveal>

      <RevealStagger
        className="mt-14 flex flex-col divide-y divide-border border-y border-border"
        stagger={0.08}
      >
        {skills.map((group) => (
          <div
            key={group.category}
            className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-[200px_1fr] sm:gap-8"
          >
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
              {group.category}
            </p>
            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <TechBadge key={item} name={item} />
              ))}
            </div>
          </div>
        ))}
      </RevealStagger>
    </section>
  );
}

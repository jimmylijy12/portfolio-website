import { existsSync } from "node:fs";
import { join } from "node:path";
import { About } from "@/components/about";
import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { Nav } from "@/components/nav";
import { Projects } from "@/components/projects";
import { Skills } from "@/components/skills";
import { projects, site } from "@/lib/site";

// Tells Google who the site is about, so a search for the name can show a
// proper profile result linked to GitHub and LinkedIn.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: site.url,
  mainEntity: {
    "@type": "Person",
    name: site.name,
    alternateName: ["Jimmy Li", "Li Junyu (Jimmy)"],
    url: site.url,
    description: "Computer Science student at the National University of Singapore who builds iOS apps, web products and games.",
    affiliation: { "@type": "CollegeOrUniversity", name: "National University of Singapore" },
    address: { "@type": "PostalAddress", addressLocality: "Singapore", addressCountry: "SG" },
    sameAs: [site.github, site.linkedin],
    knowsAbout: ["iOS development", "SwiftUI", "React", "Next.js", "TypeScript", "Supabase", "Game development"],
  },
  hasPart: projects.map((p) => ({
    "@type": "CreativeWork",
    name: p.title,
    url: `${site.url}/projects/${p.slug}`,
  })),
};

export default function Home() {
  // Drop a PDF at public/resume.pdf and the hero grows a Résumé button.
  const hasResume = existsSync(join(process.cwd(), "public", "resume.pdf"));
  return (
    <div className="flex flex-1 flex-col">
      <JsonLd data={personJsonLd} />
      <Nav />
      <main className="flex flex-1 flex-col">
        <Hero hasResume={hasResume} />
        <About />
        <Projects />
        <Skills />
        <Footer hasResume={hasResume} />
      </main>
    </div>
  );
}

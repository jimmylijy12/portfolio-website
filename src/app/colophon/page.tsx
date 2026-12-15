import type { Metadata } from "next";
import Link from "next/link";
import { backgroundMusic, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "How this site is built · Li Junyu",
  description: "The stack, the particle effects and the credits behind jimmylijunyu.com.",
};

const sections: { heading: string; body: React.ReactNode[] }[] = [
  {
    heading: "Stack",
    body: [
      "Next.js 16 (App Router) with React 19, TypeScript and Tailwind CSS v4, deployed on Vercel. Every page is statically generated at build time, including the link-preview image, which is drawn with next/og.",
      "Type is Google Sans Flex, with Google Sans Code for the nav and small numbers.",
    ],
  },
  {
    heading: "The name you can break",
    body: [
      "The heading on the homepage is a real <h1>, so screen readers and search engines read it normally. On top of it sits a Canvas 2D layer: the name is drawn offscreen in the heading's own font, sampled every few pixels, and each sample becomes a particle with a spring pulling it home and damping to settle it.",
      "Your cursor pushes particles away and a click sends a shockwave. In the 15-second game, a strong enough hit knocks a particle loose so it falls under gravity instead of springing back, and the score is the share of the name that's down. The canvas stops drawing when it's off screen or the tab is hidden, and the whole effect is skipped if your system asks for reduced motion.",
      "The 404 page uses the same code on the number 404, and the footer remembers your best score in your browser's local storage.",
    ],
  },
  {
    heading: "The rest of the page",
    body: [
      "The stack matrix is plain HTML and CSS: each lit dot is a tool that really shipped in that project, and the row and column highlighting is a few lines of React state. The photo pile in About and the small UI motion use Framer Motion. The clicks and ticks are synthesized live with the Web Audio API rather than loaded as files.",
      "Opening a project uses the browser's View Transitions API through React's <ViewTransition>: the card's cover and title glide into the case-study header, and back again. It adds almost no JavaScript, and in browsers without support the page simply switches.",
      "There is no 3D library on the site any more. An earlier version used Three.js for two background effects, which was about half of all the JavaScript a visitor downloaded, so it went.",
    ],
  },
  {
    heading: "Credits",
    body: [
      <>
        Background music: &ldquo;{backgroundMusic.title}&rdquo; by{" "}
        <a
          href={backgroundMusic.artistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline decoration-border underline-offset-4 hover:decoration-accent"
        >
          {backgroundMusic.artist}
        </a>{" "}
        on Pixabay.
      </>,
    ],
  },
];

export default function ColophonPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 pb-28 pt-32 sm:pt-40">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground"
      >
        <span>&larr;</span>
        Home
      </Link>
      <h1 className="mt-8 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        How this site is built
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-foreground/85">
        A short colophon: what this site runs on, how the effects work, and who I borrowed ideas
        from.
      </p>

      <div className="mt-14 flex flex-col gap-12">
        {sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {section.heading}
            </h2>
            {section.body.map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <p className="mt-16 border-t border-border pt-6 text-sm text-muted">
        Last updated {site.updated}.
      </p>
    </main>
  );
}

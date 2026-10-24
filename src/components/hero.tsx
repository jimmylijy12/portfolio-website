"use client";

import { motion } from "framer-motion";
import { ArrowDownIcon } from "@/components/icons";
import { RingParticles } from "@/components/ring-particles";
import { ScrambleText } from "@/components/scramble-text";
import { site } from "@/lib/site";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" as const } },
};

// See nav.tsx — smooth scrolling is scoped to these in-page hash links
// individually rather than set globally, so it doesn't also apply to
// Next.js's own scroll-to-top on page navigation.
function smoothScrollTo(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });
}

export function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-6"
    >
      <RingParticles />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 flex max-w-4xl flex-col items-center text-center"
      >
        <motion.p
          variants={item}
          className="mb-6 select-none font-mono text-xs uppercase tracking-[0.22em] text-accent sm:text-sm"
        >
          {site.role}
        </motion.p>
        <motion.h1
          variants={item}
          className="select-none text-6xl font-medium tracking-[-0.03em] text-foreground sm:text-7xl md:text-8xl lg:text-[108px] lg:leading-[1.04]"
        >
          <ScrambleText text={site.name} scrambleOnHold />
        </motion.h1>
        <motion.p
          variants={item}
          className="mt-7 max-w-lg text-balance text-lg text-muted sm:text-xl"
        >
          {site.tagline}
        </motion.p>
        <motion.div variants={item} className="mt-10 flex items-center gap-4">
          <a
            href="#projects"
            onClick={(e) => smoothScrollTo(e, "#projects")}
            className="rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <ScrambleText text="View projects" />
          </a>
          <a
            href="#contact"
            onClick={(e) => smoothScrollTo(e, "#contact")}
            className="rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <ScrambleText text="Get in touch" />
          </a>
        </motion.div>
      </motion.div>

      <motion.a
        href="#about"
        onClick={(e) => smoothScrollTo(e, "#about")}
        aria-label="Scroll to about section"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute bottom-8 z-10 text-muted transition-colors hover:text-foreground"
      >
        <motion.span
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="block"
        >
          <ArrowDownIcon className="h-5 w-5" />
        </motion.span>
      </motion.a>
    </section>
  );
}

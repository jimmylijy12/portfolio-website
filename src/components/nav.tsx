"use client";

import { motion } from "framer-motion";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

const links = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

// `scroll-behavior: smooth` used to be global (html { ... } in globals.css),
// but that also caught Next.js's own scroll-to-top on route navigation —
// clicking into a project page would land, then visibly animate up to the
// top. Scoping smooth scrolling to just these in-page hash links (the only
// place it's actually wanted) keeps page navigation instant.
function smoothScrollTo(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const id = href.slice(1);
  const target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth" });
}

export function Nav() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4"
    >
      <nav className="flex w-full max-w-3xl items-center justify-between rounded-full border border-border/80 bg-background/70 px-5 py-2.5 backdrop-blur-md">
        <a
          href="#top"
          onClick={(e) => smoothScrollTo(e, "#top")}
          className="font-mono text-sm tracking-tight text-foreground"
        >
          {site.shortName}
        </a>
        <div className="flex items-center gap-6">
          <ul className="flex items-center gap-6 text-sm text-muted">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => smoothScrollTo(e, link.href)}
                  className="transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </motion.header>
  );
}

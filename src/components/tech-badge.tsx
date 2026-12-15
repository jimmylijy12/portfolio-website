import type { IconType } from "react-icons";
import { FaJava } from "react-icons/fa6";
import {
  SiApple,
  SiC,
  SiClaude,
  SiClerk,
  SiCplusplus,
  SiDeepseek,
  SiDigitalocean,
  SiExpress,
  SiMysql,
  SiExpo,
  SiGit,
  SiGooglemaps,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPrisma,
  SiPython,
  SiReact,
  SiRevenuecat,
  SiSentry,
  SiShadcnui,
  SiGodotengine,
  SiSharp,
  SiStripe,
  SiSupabase,
  SiSwift,
  SiTailwindcss,
  SiTypescript,
  SiUnity,
  SiUnsplash,
  SiVercel,
} from "react-icons/si";

// Simple Icons ship as monochrome glyphs, not theme-aware, so each one sits
// on a small fixed white chip inside the pill (like a logo on a badge) —
// that keeps brand color legible against both the light and dark card
// background instead of needing per-icon dark-mode overrides.
const TECH_ICONS: Record<string, { Icon: IconType; color: string }> = {
  "Next.js": { Icon: SiNextdotjs, color: "#000000" },
  React: { Icon: SiReact, color: "#61DAFB" },
  "React Native": { Icon: SiReact, color: "#61DAFB" },
  TypeScript: { Icon: SiTypescript, color: "#3178C6" },
  "Tailwind CSS": { Icon: SiTailwindcss, color: "#06B6D4" },
  "shadcn/ui": { Icon: SiShadcnui, color: "#000000" },
  "Node.js": { Icon: SiNodedotjs, color: "#339933" },
  PostgreSQL: { Icon: SiPostgresql, color: "#4169E1" },
  Prisma: { Icon: SiPrisma, color: "#0C344B" },
  Supabase: { Icon: SiSupabase, color: "#3ECF8E" },
  "Google Maps": { Icon: SiGooglemaps, color: "#4285F4" },
  "Google Places": { Icon: SiGooglemaps, color: "#4285F4" },
  "Google Routes": { Icon: SiGooglemaps, color: "#4285F4" },
  Vercel: { Icon: SiVercel, color: "#000000" },
  Expo: { Icon: SiExpo, color: "#000020" },
  Clerk: { Icon: SiClerk, color: "#6C47FF" },
  RevenueCat: { Icon: SiRevenuecat, color: "#F4623A" },
  Python: { Icon: SiPython, color: "#3776AB" },
  DeepSeek: { Icon: SiDeepseek, color: "#4D6BFE" },
  Unsplash: { Icon: SiUnsplash, color: "#000000" },
  Apple: { Icon: SiApple, color: "#000000" },
  Unity: { Icon: SiUnity, color: "#000000" },
  "C#": { Icon: SiSharp, color: "#239120" },
  Godot: { Icon: SiGodotengine, color: "#478CBF" },
  Swift: { Icon: SiSwift, color: "#F05138" },
  SwiftUI: { Icon: SiSwift, color: "#F05138" },
  Claude: { Icon: SiClaude, color: "#D97757" },
  Java: { Icon: FaJava, color: "#f89820" },
  Git: { Icon: SiGit, color: "#F05032" },
  C: { Icon: SiC, color: "#A8B9CC" },
  "C++": { Icon: SiCplusplus, color: "#00599C" },
  JavaScript: { Icon: SiJavascript, color: "#F7DF1E" },
  "HTML5/CSS3": { Icon: SiHtml5, color: "#E34F26" },
  Stripe: { Icon: SiStripe, color: "#635BFF" },
  Sentry: { Icon: SiSentry, color: "#362D59" },
  MySQL: { Icon: SiMysql, color: "#4479A1" },
  Express: { Icon: SiExpress, color: "#000000" },
  DigitalOcean: { Icon: SiDigitalocean, color: "#0080FF" },
};

export function TechBadge({ name }: { name: string }) {
  const entry = TECH_ICONS[name];

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background-raised py-1.5 pl-1.5 pr-3 text-xs text-foreground">
      {entry && (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white">
          <entry.Icon className="h-3 w-3" style={{ color: entry.color }} />
        </span>
      )}
      {name}
    </span>
  );
}

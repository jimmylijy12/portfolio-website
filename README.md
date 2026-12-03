# jimmylijunyu.com

Source for my personal site: [**jimmylijunyu.com**](https://jimmylijunyu.com). It hosts project write-ups for PlateScan, HiveMind, Waypoint, DailyLog and my games, and a playable web build of Momo: The Curse.

## What's interesting in here

- **Particle effects:** Three.js scenes for the hero, skills and contact sections. They use GLSL simplex noise and Poisson-disk sampling, and the contact particles run in a Web Worker so the main thread stays free.
- **Write-ups as data:** every project page is generated from one typed config ([`src/lib/site.ts`](src/lib/site.ts)) and rendered by a single dynamic route, `src/app/projects/[slug]`.
- **Embedded game:** Momo's Godot HTML5 export runs on the page.
- **Motion:** GSAP and Framer Motion, with light/dark themes and an optional ambient music toggle.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS · Three.js · GSAP · Framer Motion · Vercel

## Running locally

```bash
npm install
npm run dev
```

---

Background music: "Meditation" by [ApalonBeats](https://pixabay.com/users/apalonbeats-54803662/) (Pixabay).

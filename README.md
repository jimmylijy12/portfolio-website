# jimmylijunyu.com

Source for my personal site: [**jimmylijunyu.com**](https://jimmylijunyu.com). It hosts project write-ups for PlateScan, HiveMind, Waypoint, DailyLog and my games, and a playable web build of Momo: The Curse.

## What's interesting in here

- **Playable hero:** the name is a Canvas 2D pixel-particle field you can push around, with a 15-second "Break my name" mini-game.
- **Stack matrix:** tools against the projects they shipped in, with LED-style dots and row/column highlighting.
- **Photo pile:** a stack of prints in About you can click or flick through.
- **Write-ups as data:** every project page is generated from one typed config ([`src/lib/site.ts`](src/lib/site.ts)) and rendered by a single dynamic route, `src/app/projects/[slug]`.
- **Embedded game:** Momo's Godot HTML5 export runs on the page.
- **Motion:** Framer Motion, with light/dark themes and an optional ambient music toggle.
- **View transitions:** a project card's cover and title morph into the case-study header (React `<ViewTransition>`).
- **Search and sharing:** `sitemap.ts`, `robots.ts`, JSON-LD (Person and each project), and a generated link-preview image per case study.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS · Framer Motion · Vercel

## Running locally

```bash
npm install
npm run dev
```

---

Background music: "Meditation" by [ApalonBeats](https://pixabay.com/users/apalonbeats-54803662/) (Pixabay).

## Refreshing app screenshots

`scripts/refresh-screens.sh` recaptures the HiveMind and PlateScan screens from the booted iOS Simulator (both dev builds installed, HiveMind's Metro server running). Add `--clip` to re-record the HiveMind feed clip; that needs Accessibility permission for your terminal so it can drive swipes. The screens show whatever stories are live, so review them before committing.

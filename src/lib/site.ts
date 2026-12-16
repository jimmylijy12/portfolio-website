export const site = {
  name: "Li Junyu",
  shortName: "Jimmy",
  role: "Year 2 CS @ NUS",
  /** Canonical origin. The apex domain 308s to www, so links point here directly. */
  url: "https://www.jimmylijunyu.com",
  tagline: "I build apps people use, and games people rage-quit.",
  email: "jimmylijy12@gmail.com",
  github: "https://github.com/jimmylijy12",
  linkedin: "https://www.linkedin.com/in/jimmy-li-junyu/",
  /** Shown in the footer. Bump it when the content changes. */
  updated: "December 2026",
};

export const backgroundMusic = {
  src: "/audio/meditation.mp3",
  title: "Meditation",
  artist: "ApalonBeats",
  artistUrl: "https://pixabay.com/users/apalonbeats-54803662/",
};

// Homepage "stack" matrix: tools down the side, the work they were used in
// across the top. Every dot is backed by a project write-up or the résumé,
// so it shows where a tool was used instead of a self-rated skill bar.
export const stackColumns: { id: string; label: string; short: string; slug?: string }[] = [
  { id: "waypoint", label: "Waypoint", short: "Waypoint", slug: "waypoint" },
  { id: "hivemind", label: "HiveMind", short: "HiveMind", slug: "hivemind" },
  { id: "platescan", label: "PlateScan", short: "PlateScan", slug: "platescan" },
  { id: "dailylog", label: "DailyLog", short: "DailyLog", slug: "dailylog" },
  { id: "emma", label: "EMMA Matrix (work)", short: "EMMA" },
  { id: "momo", label: "Momo: The Curse", short: "Momo", slug: "momo-the-curse" },
  { id: "armg", label: "A Real Man's Game", short: "Boxing", slug: "a-real-mans-game" },
  { id: "ring", label: "Tremor ring (IDEATE)", short: "Ring" },
];

export const stackGroups: { group: string; tools: { name: string; usedIn: string[] }[] }[] = [
  {
    group: "Languages",
    tools: [
      { name: "TypeScript", usedIn: ["waypoint", "hivemind", "dailylog", "emma"] },
      { name: "Swift", usedIn: ["platescan"] },
      { name: "Python", usedIn: ["hivemind", "ring"] },
      { name: "C#", usedIn: ["armg"] },
      { name: "GDScript", usedIn: ["momo"] },
      { name: "C++", usedIn: ["ring"] },
    ],
  },
  {
    group: "Apps",
    tools: [
      { name: "React", usedIn: ["waypoint", "dailylog", "emma"] },
      { name: "Next.js", usedIn: ["waypoint", "dailylog"] },
      { name: "React Native", usedIn: ["hivemind"] },
      { name: "SwiftUI", usedIn: ["platescan"] },
    ],
  },
  {
    group: "Backend",
    tools: [
      { name: "Supabase", usedIn: ["waypoint", "hivemind", "platescan", "dailylog"] },
      { name: "PostgreSQL", usedIn: ["waypoint", "hivemind"] },
      { name: "MySQL", usedIn: ["emma"] },
      { name: "Node.js", usedIn: ["waypoint", "emma"] },
    ],
  },
  {
    group: "AI & services",
    tools: [
      { name: "Claude", usedIn: ["hivemind", "platescan"] },
      { name: "DeepSeek", usedIn: ["waypoint", "hivemind"] },
      { name: "LiveBlocks", usedIn: ["waypoint"] },
      { name: "RevenueCat", usedIn: ["hivemind", "platescan"] },
      { name: "Stripe", usedIn: ["dailylog"] },
    ],
  },
  {
    group: "Games & hardware",
    tools: [
      { name: "Unity", usedIn: ["armg"] },
      { name: "Godot", usedIn: ["momo"] },
      { name: "ESP32", usedIn: ["ring"] },
    ],
  },
  {
    group: "Shipping",
    tools: [
      { name: "Vercel", usedIn: ["waypoint", "dailylog"] },
      { name: "DigitalOcean", usedIn: ["emma"] },
    ],
  },
];

/** Languages and tools used outside the projects above (coursework etc.). */
export const stackAlso = [
  "Java",
  "JavaScript",
  "SQL",
  "Tailwind CSS",
  "Prisma",
  "Express",
  "Expo",
  "Clerk",
  "Sentry",
  "Git",
];

// Work and study timeline for the About section (from the résumé).
export const experience: { when: string; title: string; org: string; detail: string }[] = [
  {
    when: "Aug 2026 – now",
    title: "Software Developer",
    org: "Developer Group @ NUS Computing",
    detail:
      "Building a guided chatbot for It's Raining Raincoats, a Singapore non-profit, so migrant workers can browse, apply for and check in to excursions. Team of 7, code-reviewed PRs.",
  },
  {
    when: "Sep – Nov 2026",
    title: "Product Engineer",
    org: "EMMA Matrix (pre-seed, NUS Enterprise-backed)",
    detail:
      "Co-owned product design of a B2B corporate wellness platform, built it full-stack (React, Node, MySQL), ran staging and production on DigitalOcean, and pitched it to two enterprise clients with the founders.",
  },
  {
    when: "Aug – Oct 2026",
    title: "IDEATE semi-finalist",
    org: "Adaptive vibrotactile ring",
    detail:
      "Led software for a finger-worn haptic device for hand-tremor patients: ~77 Hz IMU streaming on an ESP32 and FFT analysis of tremor frequency.",
  },
  {
    when: "2026",
    title: "Hackathons",
    org: "DSTA Brainhack, Huawei Tech4City, SingHacks",
    detail:
      "Speech recognition at 96.2% accuracy and YOLOv8 vision at Brainhack; an AI lecture assistant at Tech4City; an AI surplus-food marketplace with XRPL payments at SingHacks.",
  },
];

export type WriteupSection = {
  heading: string;
  level?: 2 | 3;
  body: string[];
  table?: { headers: string[]; rows: string[][] };
  // `compact` narrows the image instead of stretching it to the full column
  // width — for portrait screenshots (e.g. a login form) that otherwise
  // render oversized next to a column of body text. `position` defaults to
  // "before" (right after the heading, the usual "here's what this looks
  // like" lead-in) — set "after" to run the image below the body text
  // instead, for sections that read better as explain-then-show.
  image?: {
    src: string;
    width: number;
    height: number;
    alt: string;
    caption?: string;
    compact?: boolean;
    position?: "before" | "after";
  };
  // Short callout list, e.g. a set of standalone principles or takeaways.
  callout?: { title: string; items: string[] };
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  description: string;
  longDescription: string[];
  // Optional deep-dive write-up rendered instead of longDescription on the
  // project page: titled sections (technical decision + tradeoff), some with
  // a comparison table. Falls back to longDescription when absent.
  writeup?: WriteupSection[];
  // Full tech stack, rendered as icon badges on the project page instead of
  // the compact `tags` row (which stays short for the homepage card grid).
  stack?: string[];
  tags: string[];
  links: { label: string; href: string }[];
  images: { src: string; width: number; height: number }[];
  status?: "coming-soon";
  // Homepage card extras. `featured` projects get a large card at the top
  // of the grid. `highlight` is one short, factual proof line shown on the
  // card. `screens` (portrait phone screenshots, optional `video` loop for
  // the centre phone) renders a phone-fan cover instead of `images[0]`;
  // `gallery` images cross-fade on hover.
  featured?: boolean;
  highlight?: string;
  screens?: string[];
  video?: string;
  gallery?: string[];
  /** Homepage card cover, when it should differ from images[0]. */
  cover?: string;
  // Case-study header: a one-line summary and a few key facts (role, when,
  // result), so a skimming reader gets the point before the long write-up.
  summary?: string;
  facts?: { label: string; value: string }[];
  /** Featured projects only: three short proof points for the homepage showcase. */
  keyFacts?: string[];
};

export const projects: Project[] = [
  {
    slug: "waypoint",
    title: "Waypoint",
    category: "Web App · NUS Orbital",
    description:
      "A trip planner for groups, built for NUS Orbital. Friends edit the same day-by-day itinerary at the same time, on a live map with routes and a shared budget, or have AI draft the whole trip.",
    longDescription: [
      "Waypoint is an intelligent, collaborative trip-planning web app built for NUS Orbital 2026: search attractions, build a day-by-day itinerary with drag-and-drop, or let AI generate the whole thing, with real-time collaboration, budget splitting, and a social feed built in.",
    ],
    writeup: [
      {
        heading: "Why This Problem Matters",
        body: [
          "Planning a trip with friends usually means three tools fighting each other: a WhatsApp thread for deciding on attractions, a Google Doc nobody keeps updated, and a spreadsheet for who paid for what. None of them update in real time, and none of them talk to each other.",
          "Waypoint is built for the group that doesn't want to become project managers just to plan a five-day trip: one shared itinerary, editable by everyone at once, with the routing and the money math handled underneath it. It's our NUS Orbital 2026 project, built by two of us (Waypoint Wizards), aiming for the Apollo level of achievement.",
        ],
      },
      {
        heading: "Creating a Trip and Finding Attractions",
        image: {
          src: "/projects/waypoint/new-trip.png",
          width: 970,
          height: 662,
          alt: "New trip form asking for a destination, start date, and end date",
          compact: true,
        },
        body: [
          "A trip starts with a destination and a date range. Behind that one form, the destination is geocoded first, then used to query the Google Places Text Search API for nearby attractions, restaurants, and points of interest, each with a rating, address, and review count.",
          "Decoupling the free-text destination a user types from the structured location data Places needs was deliberate: it lets the same search box work whether someone types a city, a neighbourhood, or a specific landmark, without the user having to think about the difference.",
        ],
      },
      {
        heading: "The Interactive Map",
        level: 3,
        image: {
          src: "/projects/waypoint/map.jpg",
          width: 1600,
          height: 850,
          alt: "Interactive Google Map showing attraction markers and a drawn route in Da Nang",
        },
        body: [
          "Attractions show up as markers on a Google Map (@vis.gl/react-google-maps) next to the results list. Clicking a marker scrolls to its card; selecting a card pans the map to its coordinates. It sounds like a small detail, but keeping the list and the map in sync is what makes browsing attractions feel like one interface instead of two.",
        ],
      },
      {
        heading: "Drag-and-Drop Itinerary Builder",
        level: 3,
        image: {
          src: "/projects/waypoint/drag-drop.jpg",
          width: 1600,
          height: 829,
          alt: "Attraction card being dragged into a day-by-day itinerary sidebar",
        },
        body: [
          "Attractions get dragged straight from the results panel into a day-by-day sidebar built with @dnd-kit, and reordered within a day the same way. The sidebar grows to however many days the trip spans, so a two-day weekend and a two-week trip use the exact same builder.",
        ],
      },
      {
        heading: "Real-Time Collaboration: LiveBlocks Over Rolling Our Own",
        image: {
          src: "/projects/waypoint/liveblocks-architecture.png",
          width: 1100,
          height: 1326,
          alt: "Diagram of the LiveBlocks real-time collaboration architecture, from browser tab to database",
        },
        body: [
          "The core requirement was that multiple people editing the same itinerary see each other's changes immediately, not on refresh. Building that on raw WebSockets means owning conflict resolution, reconnection, and presence tracking yourself. A simple realtime database like Firebase gives you sync, but it's last-write-wins and has no concept of live cursors.",
          "We went with LiveBlocks and modeled each trip as a LiveMap keyed by day, each holding a LiveList of LiveObjects for that day's stops, rather than one serialized blob for the whole itinerary. That structure matters: it lets LiveBlocks merge concurrent edits at the level of a single day's list instead of requiring a lock on the entire itinerary. Presence (who's viewing, where their cursor is) comes for free, and edits land across every connected client in about 100ms.",
          "The editor itself is split into a TripClient shell, which calls the liveblocks-auth endpoint (checking the Collaborator table so only authorized users can join a room) and seeds initialStorage from the database on first visit, and a TripInner component holding all the live hooks (useStorage, useMutation, useMyPresence, useOthers). That split keeps the one-time \"load from database\" logic separate from the continuously-updating \"live editing\" logic.",
        ],
        table: {
          headers: ["Approach", "Conflict Handling", "Presence/Cursors", "Effort"],
          rows: [
            ["Raw WebSockets", "Build it yourself", "Build it yourself", "High"],
            ["Firebase Realtime DB", "Last-write-wins", "Not built in", "Medium"],
            ["LiveBlocks", "CRDT-backed, built in", "Built in", "Low"],
          ],
        },
      },
      {
        heading: "Save-on-Demand, Not Autosave",
        level: 3,
        body: [
          "Itinerary state lives in LiveBlocks storage first; an explicit Save button is what syncs it down to Postgres. With several people editing the same trip at once, a clear save boundary was easier to reason about than trying to merge a stream of continuous writes into a relational schema.",
          "The honest tradeoff: it's save-on-demand, not autosave, so a change can be lost if nobody hits save before closing the tab. That's a known limitation, not an oversight. The alternative was a much harder consistency problem for a feature that isn't the core value of the app, and it's the first thing on the list if this ever needs to handle less careful users.",
        ],
      },
      {
        heading: "Where Every Trip Lives",
        image: {
          src: "/projects/waypoint/dashboard.png",
          width: 1431,
          height: 779,
          alt: "User dashboard listing several saved trips as cards",
        },
        body: [
          "Every saved trip shows up on a dashboard scoped to the signed-in user, backed by a single GET /api/get-user-trips/[userId] route. It's a small feature next to the collaborative editor, but it's the page most users actually land on first, so it stayed on the punch list for every milestone.",
        ],
      },
      {
        heading: "Authentication: Migrating Off a Custom JWT System Mid-Project",
        image: {
          src: "/projects/waypoint/login.png",
          width: 800,
          height: 1126,
          alt: "Login screen with email and password fields and a Sign in with Google button",
          compact: true,
        },
        body: [
          "Waypoint didn't start on Supabase Auth. The first version signed and verified its own JWTs with jose and bcrypt, stored in an HTTP-only cookie, all hand-rolled in src/lib/auth/tokens.ts. It worked, but every protected route had to call getCurrUserId() or verifyJWT() itself, and Google sign-in was still on the to-do list.",
          "Partway through the project we migrated to Supabase Auth: email and password with sessions in Supabase's own HTTP-only cookies, plus Google OAuth, with session refresh handled centrally in src/proxy.ts (Next.js middleware), which also gates protected routes server-side. That's a smaller surface for us to get wrong, since token signing, hashing, and session refresh are no longer our code to maintain.",
          "The migration itself was a substantial mid-project refactor: the custom tokens.ts module and its unit tests were deleted entirely, and every API route that previously checked a custom JWT had to be rewritten against Supabase's session retrieval instead. Google OAuth added its own edge case, since the first sign-in via OAuth has no matching User row yet, so we auto-create one from the Google profile (name and avatar), de-duplicating the name if it's already taken by another user.",
        ],
        table: {
          headers: ["", "Custom JWT (jose + bcrypt)", "Supabase Auth"],
          rows: [
            ["Session handling", "Hand-rolled, our code to maintain", "Managed, HTTP-only cookies"],
            ["Google OAuth", "Not implemented", "Built in"],
            ["Failure surface", "Every bug is ours to find", "Delegated to Supabase"],
          ],
        },
      },
      {
        heading: "Photo Uploads Stay Server-Side",
        level: 3,
        body: [
          "Profile pictures upload through a server-side route, /api/upload-avatar, which writes to Supabase Storage using the service role key rather than uploading directly from the client. That pattern predates the auth migration (it originally worked around the custom JWT system being incompatible with Supabase's row-level security), but it stayed even after switching to Supabase Auth natively, simply because it keeps the service role key off the client entirely and it already worked.",
        ],
      },
      {
        heading: "Social System: Following, Mutual Friends, and Who Gets Invited",
        image: {
          src: "/projects/waypoint/socials.png",
          width: 944,
          height: 355,
          alt: "Socials page listing followers and following with a search box",
        },
        body: [
          "Following is modeled as a directed, status-bearing relationship (PENDING or ACCEPTED) rather than a simple symmetric link. One Follow table ends up representing follow requests, one-directional follows, and mutual friendships all at once: a mutual friendship is just two ACCEPTED rows between the same pair of users, pointing in opposite directions. That's the gate we check before letting anyone invite a collaborator onto a trip.",
          "Querying for mutual friends efficiently took more care than it first looked: naively checking both directions of a relationship for every candidate user doesn't scale as a friend list grows, so the query had to be written to do that check in one pass rather than one lookup per candidate.",
        ],
      },
      {
        heading: "The Follow Request Flow",
        level: 3,
        image: {
          src: "/projects/waypoint/follow-request.png",
          width: 717,
          height: 543,
          alt: "Follow request modal with accept and reject buttons",
          compact: true,
        },
        body: [
          "Requests sit in a modal until they're accepted or rejected. Because inviting a collaborator requires mutual acceptance, the invite flow could never be designed independently of the social system: the two had to be built together from the start.",
        ],
      },
      {
        heading: "Collaborator Management: Optimistic UI, With a Rollback",
        level: 3,
        body: [
          "The itinerary owner invites mutual friends as collaborators from a panel that updates the collaborator list immediately on invite or remove, before the server has confirmed anything. That optimistic update is what makes the panel feel instant, but it introduces the usual risk of the UI drifting from server state if a request fails after the UI has already changed. We handle that by rolling back the optimistic change on any error response from the invite or remove endpoints.",
        ],
      },
      {
        heading: "Routes, Transit Colors, and API Budget",
        image: {
          src: "/projects/waypoint/route-directions.jpg",
          width: 1600,
          height: 798,
          alt: "Trip details panel showing a driving route between two stops, with a collaborators list",
        },
        body: [
          "Once a day has attractions in it, Waypoint fetches walking, driving, and transit directions between every consecutive pair via the Google Routes API, and renders them as coloured polylines on the map. Transit segments render in the transit line's actual colour rather than one generic colour for all of them, so a multi-leg journey shows an MRT segment and a bus segment as visibly different at a glance.",
          "Three transport modes times every consecutive pair of attractions, across every day of a trip, multiplies the number of Routes API calls quickly as a trip grows. Fetching every day in parallel, rather than serially across the whole trip, is what keeps that within reasonable latency and quota.",
        ],
      },
      {
        heading: "Profiles and a Feed That Doesn't Require Mutual Friends",
        image: {
          src: "/projects/waypoint/profile-card.png",
          width: 1600,
          height: 1173,
          alt: "Public user profile page showing follower and following counts and a list of posts",
        },
        body: [
          "Public profile pages at /users/[id] show a name, avatar, and follow status, with a feed of that user's published trip posts. Feed visibility deliberately mirrors the app's one-directional follow model instead of the stricter mutual-friend gate used for collaborators: seeing someone's public posts is lower stakes than editing their itinerary, so a single accepted follow is enough.",
          "Each post renders as an Instagram-style photo carousel that merges that post's individual photos with the trip's shared group photos into one ordered set. Combining two differently-scoped photo sources (post-scoped and trip-scoped) into a single carousel meant the feed query had to join across both tables rather than returning one relation, while staying capped and ordered by recency for performance.",
        ],
      },
      {
        heading: "The AI Planner: One Prompt, One Request",
        image: {
          src: "/projects/waypoint/ai-itinerary.jpg",
          width: 1600,
          height: 829,
          alt: "AI-generated multi-day itinerary for Seoul loaded into the itinerary sidebar with many attraction markers",
        },
        body: [
          "The AI itinerary generator runs on DeepSeek and produces a full multi-day plan from a single request, rather than an iterative agent loop that calls out repeatedly while refining. DeepSeek was chosen mainly for cost: itinerary generation is a per-request LLM call, not a one-off feature, and keeping the marginal cost of every generated trip low mattered for a student project on a limited budget.",
          "Generating the whole route in one request, instead of per day or per attraction, keeps the trip coherent, since the model reasons about the entire trip at once rather than losing context between separate calls. The result loads into the exact same drag-and-drop sidebar used for manual planning, so it's a starting point users can immediately adjust, not a fixed output.",
          "The tradeoff is grounding: the model's output isn't checked against the Places API as it generates, so a generated attraction name isn't guaranteed to geocode. Mapping free-form model output back onto real, geocoded places was the main source of edge cases while building this feature.",
        ],
      },
      {
        heading: "Budget Tracking: A Hyphen-Shaped Bug",
        body: [
          "The budget tracker splits shared expenses equally and nets everything down to a \"who owes who\" summary between every pair of trip members. The balance-netting math lives in its own module, src/lib/balances.ts, pulled out of the BudgetPanel component specifically so it could be unit tested in isolation rather than only exercised indirectly through the UI, which is exactly what caught the bug below.",
          "That netting logic looks up each pair's running balance by a key built from their two user IDs. The first version joined the two UUIDs with a hyphen. It passed every test written with short placeholder IDs, and broke silently against real UUIDs, which themselves contain hyphens, because the separator was no longer unambiguous. Two different pairs of users could produce a key that collided, quietly merging two unrelated balances into one.",
        ],
        table: {
          headers: ["Separator", "Safe with real UUIDs?", "Why"],
          rows: [
            ["\"-\" (hyphen)", "No", "UUIDs already contain hyphens, so the key boundary is ambiguous"],
            ["\"|\" (pipe)", "Yes", "Not a legal UUID character, so the split is always unambiguous"],
          ],
        },
      },
      {
        heading: "Three Decisions I'd Make Again",
        level: 3,
        callout: {
          title: "What held up under real use",
          items: [
            "LiveBlocks as the live source of truth, Postgres only on an explicit Save: a clear boundary beat trying to merge continuous writes.",
            "Mutual friends as the gate for collaboration: it costs new users an extra step, but a trip carries real dates, budgets, and plans that shouldn't default to public.",
            "AI-generated itineraries land in the same editable board as manual ones: a wrong suggestion is exactly as easy to fix as a wrong manual entry.",
          ],
        },
        body: [],
      },
      {
        heading: "System Architecture",
        image: {
          src: "/projects/waypoint/system-architecture.png",
          width: 1100,
          height: 1513,
          alt: "Layered system architecture diagram: frontend, backend API routes, real-time and storage layer, database, external APIs",
        },
        body: [
          "The application is a layered Next.js app: pages and API routes both live in the same Next.js project, Prisma provides an ORM layer over a managed PostgreSQL database (hosted on Neon), and LiveBlocks sits on top as a real-time, in-memory collaboration layer over that persisted data. Supabase Storage handles user-uploaded photos through the same trusted server-side route pattern described above.",
        ],
      },
      {
        heading: "Tech Stack",
        body: [],
        table: {
          headers: ["Layer", "Technology"],
          rows: [
            ["Frontend", "Next.js 16, React 19, Tailwind CSS, shadcn/ui"],
            ["Backend", "Next.js API Routes (Node.js)"],
            ["Database", "PostgreSQL via Supabase (Prisma ORM)"],
            ["Auth", "Supabase Auth (email/password + Google OAuth)"],
            ["Real-Time", "LiveBlocks (collaborative storage + presence/cursors)"],
            ["File Storage", "Supabase Storage"],
            ["Maps", "Google Maps API (@vis.gl/react-google-maps)"],
            ["Directions", "Google Routes API (walking, driving, transit)"],
            ["Places", "Google Places Text Search API"],
            ["Drag & Drop", "@dnd-kit/core, @dnd-kit/sortable"],
          ],
        },
      },
      {
        heading: "Testing at This Scale",
        image: {
          src: "/projects/waypoint/testing.png",
          width: 1112,
          height: 1132,
          alt: "Terminal output showing all 22 test suites and 125 tests passing",
        },
        body: [
          "125 automated tests across 22 suites (Jest + ts-jest): unit tests for JWT utilities and the trip, social, and user services, including the balance-key logic that caught the bug above, plus integration tests for the signup, login, collaborator, and mutual-friends API routes, and 8 manual end-to-end flows covering the rest of the app by hand against the live deployment.",
          "We also ran user acceptance testing with two external testers across 7 real scenarios, from sign-up through collaborative editing and budget tracking. Every scenario scored 8 to 10 out of 10, and the same two pieces of feedback came up more than once: a desire for more onboarding guidance for new users, and a tooltip explaining the mutual-friends requirement before someone tries to invite a collaborator and gets stuck. That's the kind of gap you only find by watching someone use it for the first time.",
        ],
      },
      {
        heading: "What I'd Do Differently",
        body: [],
        table: {
          headers: ["Limitation", "Why it's there now", "What I'd reconsider"],
          rows: [
            [
              "AI itinerary quality",
              "Bounded by the DeepSeek model's output, not grounded against Places as it generates",
              "Validate or geocode generated names before they land in the sidebar",
            ],
            [
              "Collaboration needs mutual friends",
              "Deliberate trust boundary so trip data isn't visible by default",
              "A tooltip or explainer at the point someone tries to invite, per user testing",
            ],
            [
              "Save-on-demand persistence",
              "A clear save boundary was simpler than merging continuous writes",
              "An autosave fallback if this ever needs to tolerate less careful users",
            ],
          ],
        },
      },
      {
        heading: "Conclusion",
        body: [
          "Waypoint is live at waypoint-wizards.vercel.app, aiming for the Apollo level of achievement for NUS Orbital 2026. Weather-based itinerary adjustments are the one feature we scoped and didn't get to, carried forward past this milestone; everything else on the original feature list, including the extension features we weren't sure we'd reach, shipped.",
          "Building this taught me more about real-time systems and mid-project migrations than any lecture could: LiveBlocks for the collaboration layer, and a full auth system swapped out from under a working app without anyone's session breaking.",
        ],
      },
      {
        heading: "Li Junyu",
        level: 3,
        body: ["Waypoint Wizards, with Alpha Hong."],
      },
    ],
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Supabase",
      "LiveBlocks",
      "Google Maps",
      "Google Places",
      "Google Routes",
      "dnd-kit",
      "Vercel",
    ],
    tags: ["Next.js", "TypeScript", "Real-Time"],
    links: [{ label: "Visit site", href: "https://waypoint-wizards.vercel.app/" }],
    images: [{ src: "/projects/waypoint/1-home.png", width: 1440, height: 900 }],
    featured: true,
    highlight: "Live · NUS Orbital (Apollo) · 2-person team",
    keyFacts: ["Live on the web", "Edits sync between users in ~100 ms", "2-person team, NUS Orbital (Apollo)"],
    summary:
      "A real-time, multi-user trip planner: pick a destination, drag attractions into a day-by-day plan with friends, or have AI draft the whole trip.",
    facts: [
      { label: "Role", value: "Co-developer: real-time editor, trip creation, AI itinerary" },
      { label: "Team", value: "2 people" },
      { label: "When", value: "May – Jul 2026, NUS Orbital (Apollo)" },
      { label: "Result", value: "Live on the web; edits sync between users in ~100 ms" },
    ],
    cover: "/projects/waypoint/map.jpg",
    gallery: ["/projects/waypoint/drag-drop.jpg", "/projects/waypoint/ai-itinerary.jpg", "/projects/waypoint/1-home.png"],
  },
  {
    slug: "hivemind",
    title: "HiveMind: News Summary & Polls",
    category: "Mobile App",
    description:
      "A news app that cuts each story to a few sentences and shows them one at a time. A Claude pipeline writes the stories from 71 news feeds, and each one ends with a quick question about what happens next.",
    longDescription: [
      "HiveMind presents news as one full-screen story at a time, swipe to move on, with no sidebar and no recommended rabbit holes to fall into.",
    ],
    writeup: [
      {
        heading: "Why I Built This",
        body: [
          "I kept finding myself distracted by short-form content on TikTok and Instagram when what I actually wanted was to stay informed: to understand what was happening in the world well enough to form my own opinions about it and think critically, not just consume takes. HiveMind is what happened when I asked whether news could work in that same short-form format instead of competing against it.",
          "It's also my first mobile app. I wanted to build for both iOS and Android without maintaining two codebases, so that decision shaped almost everything else that follows.",
        ],
        image: {
          src: "/projects/hivemind/2-appstore.png",
          width: 1440,
          height: 900,
          alt: "HiveMind App Store listing showing mobile screenshots of the feed, search, and learning prompts",
        },
      },
      {
        heading: "Designing a Feed: TikTok's Pacing, a Newsroom's Voice",
        image: {
          src: "/projects/hivemind/feed-v103.jpg",
          width: 800,
          height: 1739,
          alt: "HiveMind story card: a photo, a short AI summary of ESA's Gaia mission, and a yes-or-no poll on its next data release",
          compact: true,
        },
        body: [
          "Getting the main feed to look like what I had in mind was the hardest design problem in the app, harder than any of the backend work. I looked at a lot of different apps before landing on what it is now: a hybrid of TikTok's full-screen, one-thing-at-a-time pacing and a news app's actual voice and layout, image up top, headline and summary below, then a row of actions: like, comment, bookmark, share, Ask, and Read for the original article.",
          "Every card that has a prediction attached shows it inline, right under the summary, as a two-option pill the reader can vote on without leaving the card. That's deliberate: the prediction is framed as part of the same thought as the article, not a separate feature bolted underneath it.",
        ],
      },
      {
        heading: "Cross-Platform From Day One: Expo Over Native",
        body: [
          "I chose Expo and React Native specifically so one TypeScript codebase could ship to both iOS and Android, which mattered a lot for a first mobile project where I didn't yet know either native platform well. Testing was the part that made this bearable: Expo Go let me run the app on my own phone by scanning a QR code, no Xcode build, no signing certificate, just save the file and watch it reload.",
          "Auth runs on Clerk (email and password, with OAuth and Sign in with Apple wired in) and the database is Supabase Postgres. The mobile client only ever holds Supabase's public anon key; every request also carries a short-lived Clerk JWT, and row-level security policies check that JWT's `sub` claim against the row's `user_id`. The service role key that can bypass RLS never ships in the app at all, it only exists in the Python pipeline that writes content.",
        ],
      },
      {
        heading: "The Pipeline: Turning RSS Into News Cards",
        body: [
          "Content doesn't come from one source. A Python pipeline pulls RSS feeds from outlets like BBC, the New York Times, the Guardian, Straits Times, CNA, TechCrunch, and ESPN, keeping only entries published in the last 48 hours and at most three per feed per run. Every article that passes gets sent to a model with a prompt that returns strict JSON: a neutral headline under 15 words, a 3 to 4 sentence factual summary, and a category. The prompt also carries an explicit exclusion list, lifestyle, celebrity, advertorial, anything not genuinely newsworthy, and the model returns `skip: true` instead of forcing a card out of content that doesn't belong in a serious news feed.",
          "In December I audited it and found it had quietly stopped. The newest card in the database was from late September, because nothing was scheduling the script, and 12 of the 37 feeds were returning nothing, Reuters among them, since its RSS feeds no longer exist. Feeds also had no timeout, so one slow site could hang a whole run. The pipeline now has 71 working feeds across 12 categories (Health, Science, Climate, and Entertainment are new), a 15-second timeout per feed, and a scheduled GitHub Actions job with a lock, so two runs can never process the same stories twice.",
        ],
      },
      {
        heading: "Choosing a Model With an Eval, Not a Guess",
        level: 3,
        body: [
          "The first version used DeepSeek, mostly for cost. When I moved the pipeline to Claude, I didn't just pick the cheapest model. I ran the same 16 real articles through Opus, Sonnet, and Haiku and compared the cards side by side. Haiku was a fraction of the price, but its summaries were thinner and one contained a factual mistake. Sonnet's facts were accurate, but its prediction questions were often about things that had already been decided. So the pipeline uses Opus for both steps.",
          "To keep that affordable, it runs on the Batch API, which charges half price in exchange for results arriving minutes later instead of instantly. A news pipeline doesn't need instant answers, so that trade cost nothing. One published card, summary plus prediction, comes to about $0.012.",
        ],
      },
      {
        heading: "Catching the Same Story Twice",
        level: 3,
        body: [
          "The same story often gets covered by five outlets with five different URLs, so URL-based deduplication alone wasn't enough. Alongside a `processed_links` table that skips any link the pipeline has already seen, a second check compares a new headline against every headline published in the last 24 hours by word overlap, and treats anything above 60% shared words as the same story already covered. It's a blunt heuristic, but it's cheap to run on every article and it catches the common case: the same breaking story re-reported by BBC, Reuters, and CNA within an hour of each other.",
        ],
      },
      {
        heading: "When the Model Ran Out of Tokens",
        level: 3,
        body: [
          "Prediction generation asks the model (DeepSeek at the time) to return a longer JSON object, question, two options, resolution criteria, a source URL, a resolve-by date, and early on it would sometimes get cut off mid-object because the response hit its token limit before finishing. The fix was two parts: a retry loop that checks the response's finish reason and tries again (up to three times) if the model got truncated or returned nothing, and raising the token budget so a full object had room to complete in one pass. Both are still in the pipeline today.",
        ],
      },
      {
        heading: "Predictions, Not Just Headlines",
        image: {
          src: "/projects/hivemind/predictions-v103.jpg",
          width: 800,
          height: 1738,
          alt: "HiveMind predictions tab listing yes-or-no questions about upcoming events, filterable by topic",
          compact: true,
        },
        body: [
          "The point of a prediction question is to make someone think about the article, not just skim it, so the prompt that generates them follows a strict priority order modeled on how real prediction markets like Polymarket and Kalshi phrase questions. If a story names two competing entities, companies, countries, teams, it becomes a head-to-head versus question. If there's a single verifiable future outcome with a date attached, it becomes a yes/no prediction with a resolution date and a source to check against. Only if neither applies does it fall back to a plain opinion question. Predictions are ranked by total votes in their own tab, so the questions the community actually engaged with rise to the top instead of just showing in publish order.",
        ],
      },
      {
        heading: "Images: When the Article Has None",
        body: [
          "Not every article has a usable image, and og:image tags aren't reliably parseable by an AI model reading raw HTML, so image sourcing runs as its own small pipeline. It scrapes the article page for an og:image meta tag first, falling back to whatever the RSS entry itself carries (media content, an enclosure, a linked image). If that comes up empty, the pipeline searches Unsplash using the article's own headline, stripped of stopwords, as the query, falling back to the category name if that search returns nothing. Whatever image wins gets downloaded, converted with Pillow, thumbnailed down to a max of 800 by 600, and re-uploaded to Supabase Storage as a compressed JPEG rather than hot-linked from the original source, since a slow or dead source image shouldn't be able to break a card. A cleanup job removes stored images for cards older than 30 days to keep storage costs from growing without bound.",
        ],
      },
      {
        heading: "Search and What's Trending",
        image: {
          src: "/projects/hivemind/search-v103.jpg",
          width: 800,
          height: 1738,
          alt: "HiveMind search tab with a Today in 5 shortcut, category chips and a trending grid of recent stories",
          compact: true,
        },
        body: [
          "Search runs a plain text match against headlines and article bodies, nothing fancier than that yet. The trending grid next to it is honestly a proxy rather than a real popularity signal right now: it surfaces recent cards from a fixed list of major outlets (BBC, CNN, Reuters, the New York Times, the Guardian) rather than ranking by actual views, likes, or votes, since the app doesn't have enough traffic yet for an engagement-based ranking to mean anything. It's a reasonable placeholder, but it's a placeholder, and it's the first thing I'd replace once there's real usage data to rank by.",
        ],
      },
      {
        heading: "Voting Without Double-Counting",
        body: [
          "Recording a vote checks for an existing response from that user before inserting a new one, so tapping a prediction twice never counts twice, it just returns the same result again. The vote percentage itself comes from a second query that fetches every response for that prediction and counts by choice, and it explicitly re-adds the caller's own vote to that count if it isn't already present in what came back, since a row-level security policy scoped too narrowly could otherwise silently exclude a user's own row from an aggregate they should be able to see. On the predictions tab, ranking by total votes across many questions runs as three batched queries, recent cards, their live predictions, all votes on those predictions, aggregated in memory, rather than one query per prediction.",
        ],
      },
      {
        heading: "Auth, Streaks, and Coming Back Tomorrow",
        body: [
          "Seen-card IDs are cached locally with AsyncStorage so the feed doesn't repeat a story a user already read, even across app restarts, and loops back around once everything in view has been seen. A daily streak counter checks, on open, whether today is already logged; if not, it increments the streak when the last visit was yesterday and resets to 1 otherwise, and separately logs which days of the current week were visited for a weekly streak banner. None of that is unique to a news app, it's the same habit-loop mechanic games and fitness apps use, but it fit the honest goal here: getting someone to actually come back and read tomorrow, not just today.",
        ],
      },
      {
        heading: "Shipping to the App Store",
        body: [
          "Getting the app built was one project; getting Apple to accept it was another. App Store Connect required a hosted privacy policy and terms of service before it would let me submit anything, plus a full pass through App Privacy and accessibility declarations. I designed the App Store screenshots with AppLaunchpad and picked App Store Optimisation keywords with a free keyword tool, since ASO keywords are apparently a real lever on how discoverable an app is and not just a formality to fill in.",
          "Then came review, and then came rejection, more than once, over more than a month of resubmitting.",
        ],
      },
      {
        heading: "What Apple Actually Rejected",
        level: 3,
        body: [
          "Two rejections taught me more about App Store guidelines than any amount of reading them beforehand did. First: any app offering third-party sign-in options has to offer Sign in with Apple alongside them, not just Google or email, so `expo-apple-authentication` got added specifically to satisfy that. Second: an account needs an in-app way to actually delete itself, not just log out or deactivate, so the profile screen now has a destructive, confirmation-gated delete button that calls Clerk's own account deletion and signs the user out. Both are small amounts of code. Neither was obvious until Apple's review said so.",
        ],
      },
      {
        heading: "Version 1.0.3: Giving People a Reason to Come Back",
        body: [
          "The first release answered \"can I read the news like this?\" The December update, version 1.0.3, was about why someone would open it again tomorrow. I researched what news and habit apps do, then built the parts that fit:",
        ],
        callout: {
          title: "What shipped in 1.0.3",
          items: [
            "Today in 5: a daily audio briefing of five top stories from your topics. Each story is narrated once with an AI voice, saved, and replayed for every listener after that, so a 45-second story costs about 1¢ to narrate once, not once per person. It keeps playing with the screen locked, like a podcast.",
            "Ask about this story: a short chat that answers questions using only that story's text, so it can't invent background. It runs on Claude Haiku, with a daily question limit per account.",
            "Streak freezes, so one missed day doesn't wipe out a streak, plus streak and morning-headline reminders, scheduled on the phone itself, no push server needed.",
            "Share cards: sharing a story sends a designed 4:5 image with the photo and headline, not just a bare link.",
            "A new onboarding that shows the product before asking for an account: pick topics, vote on a sample prediction, then sign up. Age and referral questions became optional.",
            "A security pass: signed-out requests no longer receive other people's votes or likes, and usernames are synced through a Clerk webhook with reserved names blocked.",
          ],
        },
      },
      {
        heading: "What Went Wrong",
        body: [
          "HiveMind was my first real app, and I built it for myself. I had a problem with long articles and wanted short cards I could scroll through, so I built exactly that, without doing any market research or checking whether anyone else wanted it. A later app with real demand behind it got users much more easily, and that contrast is the clearest lesson I've had about building products.",
          "The second mistake was technical. I wanted to reach everyone at once, iOS and Android, so I chose React Native and Expo. Some of the features and animations never worked properly and never felt right on iPhone, and by the time I realised it, the app was too far along to switch.",
          "What I do now: start small and targeted, and check that the need is real before building. My next apps were native Swift, for specific users with a clear need, and they did much better.",
        ],
      },
      {
        heading: "Three Things I'd Tell a First-Time Mobile Dev",
        level: 3,
        callout: {
          title: "What this project actually taught me",
          items: [
            "Expo Go turns the edit, reload, test loop into seconds instead of a native rebuild. That speed is real, but it didn't make up for animations that never felt native on iPhone, which is why my next app was Swift.",
            "Apple's review guidelines are stricter in practice than they read on paper, particularly around auth parity (match every sign-in option with Sign in with Apple) and account deletion (a real delete, not just a logout).",
            "An LLM pipeline needs the same validation discipline as the app it feeds: a strict JSON schema on the prompt, a retry loop for truncated responses, and a token budget with enough headroom to actually finish.",
          ],
        },
        body: [],
      },
      {
        heading: "Tech Stack",
        body: [],
        table: {
          headers: ["Layer", "Technology"],
          rows: [
            ["Mobile app", "Expo SDK 54, Expo Router, React Native, TypeScript"],
            ["Auth", "Clerk (email/password, OAuth, Sign in with Apple)"],
            ["Database", "Supabase (Postgres) with row-level security keyed to the Clerk JWT"],
            ["Local storage", "AsyncStorage (seen-card cache)"],
            ["Server functions", "Supabase Edge Functions (Ask, narration, username sync)"],
            ["Payments", "RevenueCat (react-native-purchases)"],
            ["Content pipeline", "Python, feedparser (RSS), Claude Opus via the Batch API, GitHub Actions schedule"],
            ["AI features", "Claude Haiku (Ask about this story), OpenAI text-to-speech (cached narration)"],
            ["Images", "Unsplash API fallback, Pillow compression, Supabase Storage"],
            ["Distribution", "Apple App Store Connect, screenshots via AppLaunchpad"],
          ],
        },
      },
      {
        heading: "What I'd Do Differently",
        body: [],
        table: {
          headers: ["Limitation", "Why it's there now", "What I'd reconsider"],
          rows: [
            [
              "\"Trending\" is a source-reputation proxy",
              "No real engagement signal is tracked yet, so it ranks by outlet instead",
              "Rank by actual views, likes, or votes once there's enough traffic for that to mean something",
            ],
            [
              "Predictions never resolve",
              "Checking outcomes automatically would be wrong some of the time, and vague questions can't resolve at all",
              "A daily checker that answers Yes, No, or Unclear with a source, plus a way to correct mistakes",
            ],
            [
              "React Native instead of native iOS",
              "I wanted iOS and Android from one codebase on my first app",
              "Go native for the platform the users are actually on; Android never shipped anyway",
            ],
          ],
        },
      },
      {
        heading: "Conclusion",
        body: [
          "HiveMind is live on the App Store, now on version 1.0.3. It's my first mobile app, and the process, from designing a feed I was actually happy with, to a pipeline that turns raw RSS into readable cards, to a month of Apple rejections that each taught me something specific, made me genuinely want to keep building for mobile. It also taught me the lesson in \"What Went Wrong\": the next thing I build starts with whether people want it.",
        ],
      },
      {
        heading: "Li Junyu",
        level: 3,
        body: ["Solo build, first mobile app."],
      },
    ],
    stack: [
      "Expo",
      "React Native",
      "TypeScript",
      "Clerk",
      "Apple",
      "Supabase",
      "PostgreSQL",
      "AsyncStorage",
      "RevenueCat",
      "Python",
      "Claude",
      "OpenAI",
      "Unsplash",
    ],
    tags: ["React Native", "Expo", "iOS"],
    links: [
      { label: "Website", href: "https://www.hivemindnews.xyz/" },
      { label: "App Store", href: "https://apps.apple.com/us/app/hivemind-news-predictions/id6784940498" },
      { label: "Code", href: "https://github.com/jimmylijy12/hivemind" },
    ],
    images: [{ src: "/projects/hivemind/1-website.png", width: 1440, height: 900 }],
    highlight: "On the App Store · 71 feeds, ~$0.012 per article",
    summary:
      "A swipeable feed of short news summaries from 71 feeds, written by an automated Claude pipeline, with a quick question on each story.",
    facts: [
      { label: "Role", value: "Solo: app, backend and news pipeline" },
      { label: "When", value: "May – Jul 2026; v1.0.3 in Dec 2026" },
      { label: "Pipeline", value: "71 RSS feeds, 12 categories, ~$0.012 per article" },
      { label: "Result", value: "On the App Store (v1.0.3), with a RevenueCat subscription" },
    ],
    keyFacts: ["On the App Store, version 1.0.3", "71 news feeds, written up by Claude", "Solo: app, backend and news pipeline"],
    screens: ["/projects/hivemind/predictions-v103.jpg", "/projects/hivemind/feed-loop-poster.jpg", "/projects/hivemind/search-v103.jpg"],
    video: "/projects/hivemind/feed-loop.mp4",
  },
  {
    slug: "platescan",
    title: "PlateScan: AI Calorie Counter",
    category: "iOS App",
    description:
      "A calorie tracker for iPhone. Photograph a meal, scan a barcode or type what you ate, and it estimates calories and macros ingredient by ingredient.",
    longDescription: [
      "PlateScan is an AI-powered nutrition tracker built to remove the friction from logging food. Point the camera at a meal and get an instant nutrition estimate instead of manually searching a food database.",
    ],
    writeup: [
      {
        heading: "Why Build My Own",
        image: {
          src: "/projects/platescan/home-v11.jpg",
          width: 900,
          height: 1955,
          alt: "PlateScan home screen showing 1,560 calories left of 2,750, protein, carbs and fat progress, water tracking and shortcuts",
          compact: true,
        },
        body: [
          "While building HiveMind I really wanted its bottom tab bar to have that iOS Liquid Glass feel and the general polish of native iOS UI, and I just couldn't get there in React Native and Expo. That stuck with me, so for the next project I wanted to build fully native in Swift.",
          "PlateScan itself was inspired by calorie counting apps like MyFitnessPal and Cal AI. I was trying to build muscle and wanted to track calories properly, but I noticed these apps charge a real premium just to scan a plate of food when the actual work is any vision-capable AI model doing the identifying. They're a vision model wrapped in a nice UI with calorie and macro tracking built around it. So I built my own version of that wrapper: scan a meal, track macros, weight, and progress over time.",
        ],
      },
      {
        heading: "The Vision Model: From DeepSeek to Claude",
        image: {
          src: "/projects/platescan/scan.jpg",
          width: 900,
          height: 1983,
          alt: "PlateScan camera screen pointed at a food bowl, with Scan Food, barcode, gallery, and manual entry options",
          compact: true,
        },
        body: [
          "Every other project I'd built that needed an AI model used DeepSeek, mostly for its cost. PlateScan needed an actual vision model, one that could look at a photo and reason about what's on the plate, so I moved to Anthropic's API. Scanning started on Claude Haiku for cost, and in December I moved it to Claude Opus 5.5, which reads a photo far more accurately even at its lowest effort setting, so a scan still takes only a few seconds. The weekly coach stays on Haiku: three short notes from a handful of numbers, once a week, doesn't need the bigger model.",
          "Getting a vision model to reliably return structured nutrition data turned out to be its own project. Early on it would sometimes fail outright, or return a response that looked complete but was missing fields, or run out of the tokens it was given mid-response. Making that reliable meant retrying failed calls, raising the token budget, and eventually rethinking how much I could actually trust the model's own schema promises.",
        ],
      },
      {
        heading: "A Server Between the App and the Model",
        body: [
          "The Anthropic API key never ships in the app. A Supabase Edge Function proxies every scan: the app uploads a photo, the function calls Claude with a fixed tool schema, and only the structured result comes back. That server also retries transient failures (rate limits, brief overload) with exponential backoff, each attempt on its own timeout, so a flaky upstream response doesn't just fail the user's scan outright.",
          "Because this endpoint has to work for anyone who opens the camera, most sign-in methods in this app don't create a real backend account, it can't be gated behind a login the way account deletion is. Instead, cost exposure is bounded by a daily request cap per device, checked with an atomic Postgres function so two scans landing at the same moment can't both slip through uncounted.",
        ],
      },
      {
        heading: "When \"Required\" Isn't Required",
        level: 3,
        image: {
          src: "/projects/platescan/details-v11.jpg",
          width: 900,
          height: 1955,
          alt: "PlateScan nutrition screen for a salmon rice bowl: an AI estimate of 620 calories with protein, carbs, fat, fiber, sugar and sodium",
          compact: true,
        },
        body: [
          "The tool schema sent to Claude marks calories, protein, fiber, sugar, sodium, and the rest as required fields, and I initially trusted that completely: the Swift model decoded them as plain non-optional properties, so a missing field would throw loudly rather than silently show zero. That assumption turned out to be wrong. A model's declared schema is a hint to steer its output, not a validated contract, and real scans came back missing fiber, sugar, or sodium while still returning a 200 OK, which hard-failed every one of those scans with a generic error.",
          "The real fix had two parts. Server-side, the request now uses structured outputs, which makes the schema an actual guarantee instead of a suggestion, so the model's output is constrained to match it. Client-side, the three micronutrients decode with a default of zero if they're ever absent instead of throwing, while calories, the three macros, and the ingredient list stay hard-required, since a response missing any of those really is broken and should fail loudly. Trusting a model's own claims about its output, without a fallback for when it's wrong, was the mistake.",
        ],
      },
      {
        heading: "Downscale Before You Upload",
        body: [
          "A photo straight from the camera is 12 megapixels or more, and none of that extra detail helps a vision model identify a plate of food, it just adds upload time the user spends staring at a loading spinner. Every photo gets resized to 1280 pixels on the long edge and compressed before it's sent, which cuts payload size substantially with no real accuracy cost, and does nothing if the photo was already smaller (like one picked from the photo library instead of the in-app camera).",
        ],
      },
      {
        heading: "Barcode Scanning: Free, But Only Per 100 Grams",
        image: {
          src: "/projects/platescan/barcode.jpg",
          width: 900,
          height: 1946,
          alt: "PlateScan barcode scanner pointed at a packaged snack, with the barcode framed and detected",
          compact: true,
        },
        body: [
          "Barcode scanning runs against Open Food Facts, a free public product database with no API key required, which made it a nice complement to the AI scanning: instant and exact for packaged food instead of a photo estimate. The catch is that Open Food Facts reports nutrition per 100 grams, not per serving, so a scanned barcode alone can't tell you what a real portion actually contains. The confirm screen lets the user adjust the amount before it gets logged, which is the one extra step barcode scanning needs that photo scanning doesn't.",
        ],
      },
      {
        heading: "The Native iOS Feel",
        body: [
          "This is the part I spent the most time on, and the whole reason I moved off Expo in the first place. The weight and goal-setting screens use a custom ruler control I built with SwiftUI's Canvas: it draws its own tick marks, coasts with decelerating momentum after a fast drag the way a native wheel picker does, and always settles exactly on a tenth instead of resting at some arbitrary in-between value. Getting that floating-point snap right (rounding to the nearest tenth as a whole-number tick count, not a raw decimal comparison) was what finally stopped the rolling digit display from looking permanently blurred mid-drag. Alongside that: a Liquid Glass tab bar, toggle switches, and picker wheels that all use SwiftUI's native components directly instead of reimplementing them, which is exactly the fidelity I couldn't get to in React Native.",
        ],
      },
      {
        heading: "Turning a Goal Into a Diet Plan",
        image: {
          src: "/projects/platescan/analytics-v11.jpg",
          width: 900,
          height: 1955,
          alt: "PlateScan analytics screen showing a week of calories by day against a 2,000-calorie goal, with average macros below",
          compact: true,
        },
        body: [
          "Onboarding turns a goal weight and timeframe into an actual daily target. The first version had a real bug here: it asked for sex, age, and height, then ignored them and calculated maintenance calories from bodyweight and activity alone, so a 25-year-old man and a 60-year-old woman of the same weight got the same number. It also started everyone's goal weight at 70 kg, so a 65 kg person choosing \"lose weight\" began on a gain target. It now uses the standard Mifflin–St Jeor formula with every answer, plus a calories-per-kilogram constant for how fast the goal weight should be reached. Protein is set per kilogram of bodyweight and scaled by whether the goal is to bulk, cut, or maintain, fat is fixed at a quarter of total calories, and carbs take whatever's left. It's the same math both the onboarding flow and the later \"Edit Goal\" screen use, so changing your goal after the fact recalculates consistently instead of drifting from what onboarding originally set.",
        ],
      },
      {
        heading: "What Apple Required",
        level: 3,
        body: [
          "The same in-app account deletion requirement I ran into with HiveMind applies here too: a Supabase Edge Function resolves the caller's own identity from their auth token, never a client-supplied id, and only then deletes the account, since trusting a client-provided id would let any signed-in user delete anyone's. It only actually applies to email/password accounts, since Apple and Google sign-in in this app are local-only and never create a real account on the backend to delete in the first place.",
          "Apple Health integration is read-only: it pulls active energy burned for the day and adds it back to the calorie budget, the same \"eat more if you moved more\" behavior MyFitnessPal and Cal AI both have. HealthKit deliberately won't tell an app whether a read request was denied, only whether it's ever been asked, so the app can only distinguish \"never asked\" from \"asked, outcome unknown\", never a clean grant or deny.",
        ],
      },
      {
        heading: "Version 1.1: More Ways to Log, and a Coach",
        body: [
          "The second big release came from testing the app end to end and comparing it with the apps people already use. The theme was making logging faster and showing people features they'd otherwise never find.",
        ],
        callout: {
          title: "What's new in 1.1",
          items: [
            "Describe Food: type \"two eggs on toast with butter\" and get the same ingredient-level estimate a photo would give, for meals you didn't photograph.",
            "A weekly AI coach on the Analytics screen: three short notes, one win, one pattern, and one thing to try. Only daily totals and a few food names are sent, never photos, and the notes are saved for the week so reopening the screen costs nothing.",
            "Bookshelf: saved meals grouped into collections, so a favourite is one tap to log again. An ingredient editor fixes a single wrong item without re-scanning.",
            "Water tracking, a weigh-in streak, and a Home Screen widget showing calories, macros, and water for the day.",
            "A three-page feature tour in onboarding and one-at-a-time tips on Home, because testing showed nothing explained what the app could do.",
            "A new icon and icon set, a floating log button, and a fix for a laggy ingredient popup.",
          ],
        },
      },
      {
        heading: "Apple's Paywall Rule",
        level: 3,
        body: [
          "Apple rejected 1.1 under guideline 3.1.2(c). On the yearly plan, the per-month equivalent ($2.08 a month) stood out more than the amount actually charged ($24.99 a year), which was in small grey text. Apple requires the billed amount to be the most prominent price. Cal AI was pulled from the App Store in April over the same rule. The fix was to lead each plan with its billed price in large type and show the monthly equivalent underneath as a detail. I kept the \"Start your 3-day free trial\" button because it's clear about what happens next.",
        ],
      },
      {
        heading: "What Went Wrong",
        body: [
          "I thought the hard part would be building the product. Then I launched, and nobody downloaded it. I had to face the possibility that people just didn't care, and I didn't know anything about growth, so I learnt it from scratch.",
          "I tried a lot: TikTok, App Store Optimisation, new screenshots, keywords, paid ads, a reworked onboarding, and different paywalls. Lots of it failed, and a lot of time went into things that produced nothing. Some of it worked, and when something did, I worked out why and built on it. That trial and error is how PlateScan got to around 100 users.",
          "The lesson is that building is only half the job. The other half is understanding what people want and reaching them. It also changed how I work: instead of expecting to know the right answer immediately, I'm much more willing to test something, learn from the result, and adjust.",
        ],
      },
      {
        heading: "What I'd Tell Myself Building This",
        level: 3,
        callout: {
          title: "What held up building this one",
          items: [
            "Native was worth the platform lock-in. The ruler slider and the Liquid Glass tab bar are the reason this exists as a Swift app instead of an Expo one.",
            "A model's declared output schema is a hint, not a guarantee, until you make it one. Structured outputs on the server and a lenient decoder on the client both exist because trusting the schema alone once caused real, silent scan failures.",
            "A thin server proxy is cheap insurance twice over: it keeps the API key off the client, and it's the one place that can rate-limit cost before a single bad actor (or a single bug) turns into a large model bill.",
          ],
        },
        body: [],
      },
      {
        heading: "Tech Stack",
        body: [],
        table: {
          headers: ["Layer", "Technology"],
          rows: [
            ["App", "Swift, SwiftUI"],
            ["AI", "Claude Opus 5.5 for photo scanning and Describe Food; Claude Haiku 5.5 for the weekly coach"],
            ["Backend", "Supabase Edge Functions (Deno), Postgres"],
            ["Auth", "Supabase Auth (email/password), Sign in with Apple"],
            ["Barcode data", "Open Food Facts API"],
            ["Health data", "Apple HealthKit (read-only)"],
            ["Widget", "WidgetKit"],
            ["Payments", "RevenueCat"],
          ],
        },
      },
      {
        heading: "Conclusion",
        body: [
          "PlateScan is live on the App Store, with version 1.1 out in December. It started as a way to avoid paying a subscription just to scan food with a vision model I could call myself, and turned into a real app: a proxied vision pipeline that's actually reliable, a goal system that turns a target weight into real macro numbers, and enough native SwiftUI polish that it finally has the feel I couldn't get out of Expo. Overall this one was genuinely fun to build.",
        ],
      },
      {
        heading: "Li Junyu",
        level: 3,
        body: ["Solo build."],
      },
    ],
    stack: ["Swift", "SwiftUI", "Claude", "Supabase", "Apple", "RevenueCat"],
    tags: ["Swift", "SwiftUI", "iOS"],
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/platescan-calorie-counter/id6791171094" },
      { label: "Code samples", href: "https://github.com/jimmylijy12/platescan" },
    ],
    images: [{ src: "/projects/platescan/1-appstore.png", width: 1440, height: 900 }],
    featured: true,
    highlight: "On the App Store · ~100 users, grown organically",
    keyFacts: ["On the App Store, version 1.1", "~100 users, grown organically", "Solo: design, Swift app and backend"],
    summary:
      "A native iOS calorie tracker: photograph a meal, scan a barcode or describe it, and get an ingredient-level estimate.",
    facts: [
      { label: "Role", value: "Solo: design, iOS app and backend" },
      { label: "When", value: "May – Jul 2026; v1.1 in Dec 2026" },
      { label: "AI", value: "Claude vision via Supabase Edge Functions" },
      { label: "Result", value: "On the App Store; ~100 users, grown organically" },
    ],
    screens: ["/projects/platescan/home-v11.jpg", "/projects/platescan/plate-v11.jpg", "/projects/platescan/details-v11.jpg"],
    video: "/projects/platescan/scan-loop.mp4",
  },
  {
    slug: "momo-the-curse",
    title: "Momo: The Curse",
    category: "Game · Godot",
    description:
      "A 2D horror roguelike made in Godot: procedurally generated caves and a monster that hunts you by sight and sound. Playable in the browser.",
    longDescription: [
      "For decades, rumors have persisted of a secluded clan in Southeast Asia devoted to a forbidden entity known as Momo. Those who encounter the curse vanish without explanation. You choose to investigate. Enter the cave. Uncover the truth. Do not trust what you see.",
    ],
    writeup: [
      {
        heading: "Why a Horror Roguelike",
        body: [
          "After A Real Man's Game, a fighting game, I wanted to try a completely different genre: 2D roguelikes. The Binding of Isaac was the biggest inspiration, a randomly generated level for every run, powerups, bosses, and \"Cobb Can Move\", another 2D horror game built around completing tasks in a level while avoiding a stalking monster. I combined both ideas into Momo: The Curse, themed around the Taiwanese found-footage horror film Incantation.",
          "I picked Godot specifically to try an engine other than Unity. Unreal was too heavy for my computer and overkill for a game that didn't need advanced graphics, and Godot's own language, GDScript, reads a lot like Python, which made the switch easier than I expected.",
        ],
      },
      {
        heading: "Pixel Art From Scratch",
        body: [
          "Godot doesn't have anything like the Unity Asset Store's flood of free character and environment packs, so almost every visual in this game, the monster, the interactable items, the player, the tileset, had to be made rather than imported. I worked across a few different browser-based pixel art tools, mainly Pixilart and Piskel, used AI to help rough out sprite designs, and hand-assembled the frames into spritesheets for animation myself. This was by a wide margin the most time-consuming and frustrating part of the whole project, and also the part I had the least prior experience with.",
        ],
      },
      {
        heading: "From a Hand-Drawn Map to a Real Generator",
        image: {
          src: "/projects/momo-the-curse/2-screenshot.png",
          width: 3456,
          height: 2234,
          alt: "Player standing among torches and a battery pickup in a generated cave room, lit by flickering torchlight",
        },
        body: [
          "My first version of the map was just me drawing directly onto the tilemap canvas. It looked fine once, but it meant every run was identical, which defeats the entire point of building something in the spirit of a roguelike. So I wrote a LevelGenerator script instead: it places a random number of non-overlapping rooms, connects each room to the next with a corridor carved between their centers, and then marks every empty tile touching a floor tile as a wall, which is what keeps the map fully enclosed without needing a separate pathfinding pass to check for unreachable rooms. Connectivity falls out of how the rooms are carved and linked in the first place, rather than being verified after the fact.",
          "Godot's tile placement also reads the four neighboring tiles around every wall cell to pick the correct edge or corner sprite, so the map reads as a proper enclosed cave instead of a grid of identical square tiles.",
        ],
      },
      {
        heading: "Seven Levels, Hand-Tuned",
        level: 3,
        body: [
          "Each of the seven levels is its own row in a config table: map size, room count range, and exactly how many batteries, torches, rocks, fuel canisters, and monsters to place, plus whether that level has a generator objective at all. Level 2 is where sound detection turns on for the monster, and level 4 is where the fuel and generator objective is introduced. Rather than one generator that scales smoothly, each level is a deliberately hand-picked difficulty step.",
        ],
        table: {
          headers: ["Level", "Map Size", "Rooms", "Monsters", "New This Level"],
          rows: [
            ["1", "35 × 35", "4–5", "1", "Base loop: batteries, torches, escape"],
            ["2", "38 × 38", "4–6", "1", "Monster can hear you"],
            ["3", "41 × 41", "5–6", "2", "Generator objective introduced"],
            ["4", "44 × 44", "5–7", "2", "Fuel canisters required to power it"],
            ["7", "53 × 53", "7–8", "4", "Largest map, fastest and farthest-sighted monster"],
          ],
        },
      },
      {
        heading: "Placing Things Without Breaking the Level",
        body: [
          "Every item spawns from a shuffled pool of valid floor tiles, popped one at a time, so nothing ever lands on a wall or on top of something else. The exit gets placed in the last room generated, and every floor tile within 5 tiles of it is then removed from the pool so nothing spawns suspiciously close to the way out. On levels with a generator, it deliberately spawns as far from the exit as possible rather than randomly, which is what turns fetching fuel into an actual trek back across the map instead of a quick errand.",
          "The monster is the pickiest to place. It retries up to 200 times, picking a random floor tile and rejecting it unless it's at least 10 tiles from where the player spawns, so a run can never open with the monster standing on top of you. Getting every one of these constraints, batteries spread out, generator and exit kept apart, monster far enough away but not on an unreachable tile, to hold at once across seven differently sized maps took a lot of trial and error.",
        ],
      },
      {
        heading: "Momo Doesn't Walk, It Drags Itself",
        body: [
          "The monster isn't a sprite that slides around, it's a two-bone inverted-kinematics rig: each hand has a \"planted\" world position, and every so often the game picks a new ideal spot for whichever hand is due to move, eases it there over a fifth of a second, and solves the elbow angle with the law of cosines so the arm bends naturally to reach it. The body itself just drags toward the midpoint of both planted hands. Every time a hand plants, it triggers a small camera shake and a drag sound whose volume and pitch depend on how close the monster is and whether it's chasing, which is a small detail that does most of the work in making it feel like something is actually crawling toward you rather than an animation playing.",
        ],
      },
      {
        heading: "Three Ways to Get Caught: Sight, Sound, and a Thrown Rock",
        body: [
          "The monster runs a small state machine: patrol, chase, and investigate. In patrol it wanders in a random direction for a few seconds at a time. It switches to chase the moment a raycast to the player is unobstructed and the player is within sight range, and drops back to patrol once the player gets far enough away, with a wider drop-out range than the spot-range so it doesn't flicker between the two states at the boundary. From level 2 onward it can also hear: the player's noise level scales with walking versus running, and if the monster is within hearing range of that noise, it starts chasing without ever needing a clean sightline.",
          "Investigate is the one built around player agency rather than the monster's own senses: throwing a carried rock sends it flying in an arc, and when it lands, any monster within its noise radius gets sent to investigate that exact spot for a few seconds before giving up and returning to patrol. It's a distraction tool in the traditional stealth-game sense, and it was worth building because it gives a cornered player an option besides running.",
        ],
      },
      {
        heading: "One Base Class for Everything You Can Pick Up",
        level: 3,
        body: [
          "Torches, rocks, batteries, fuel canisters, and the generator all extend the same Interactable base class, which owns the shared hold-to-interact logic: how long you need to hold the key, cancelling if you let go or walk away, and a progress callback each subclass can hook into for its own UI. Each item then only implements what's actually unique to it, a torch flickers and lights the area around it, a rock can be picked up or thrown, fuel gets carried to the generator. Rocks and torches even override the hold time down to zero so they interact instantly instead of needing a hold, without needing to duplicate any of the surrounding input handling to do it.",
        ],
      },
      {
        heading: "Sound and Light",
        body: [
          "Torches flicker by nudging their light energy up and down slightly every frame rather than staying at a flat brightness, which reads as fire instead of a static lamp. Almost all of the sound design, footsteps, the monster's drag, ambience, came from freesound.org, and it's the single thing that did the most to make the game feel unsettling rather than just looking unsettling. A jumpscare on capture pauses the game, plays out, and only then hands off to a game over screen, rather than cutting straight there.",
        ],
      },
      {
        heading: "Shipping to the Web",
        body: [
          "Unlike A Real Man's Game, which only ever shipped as a Windows download, I wanted this one playable directly in the browser on itch.io. Godot's web export brought its own round of issues I hadn't dealt with before, mismatched paths, things that behaved differently running in a browser sandbox than they did in the editor, that took real debugging to work through. It was worth it: a horror game people can just click and play, with no download and no convincing anyone to trust an .exe from a stranger on the internet, reaches a very different audience than a Windows-only build does.",
        ],
      },
      {
        heading: "What I'd Do Again",
        level: 3,
        callout: {
          title: "What held up across seven levels",
          items: [
            "Switching from a hand-drawn map to a real generator early. A repeated, memorized layout kills a roguelike before it starts, no matter how good the rest of the game is.",
            "Keeping the monster's behavior to three named states (patrol, chase, investigate) instead of one tangle of conditionals. Every new detection mechanic, hearing, rock throwing, was just one more way to trigger a state that already existed.",
            "One shared Interactable base class instead of five copies of the same hold-to-interact input code. Every new pickup item was a small override, not a rewrite.",
          ],
        },
        body: [],
      },
      {
        heading: "Tech Stack",
        body: [],
        table: {
          headers: ["Layer", "Technology"],
          rows: [
            ["Engine", "Godot, GDScript"],
            ["Procedural generation", "Custom room-and-corridor level generator"],
            ["Character animation", "Skeleton2D / Bone2D inverse kinematics (monster), AnimatedSprite2D (player)"],
            ["Art", "Hand-drawn pixel art (Pixilart, Piskel), AI-assisted sprite design"],
            ["Audio", "freesound.org sound effects"],
            ["Distribution", "itch.io, HTML5 web export"],
          ],
        },
      },
      {
        heading: "Conclusion",
        body: [
          "Momo: The Curse is free to play in the browser on itch.io. It's a very different game from the fighting game I made right before it, procedurally generated instead of hand-built, atmosphere-driven instead of action-driven, and almost entirely hand-drawn instead of leaning on an asset store. Between the pixel art, the level generator, and getting a monster to convincingly drag itself across the floor, it took a long time and a lot of bugs to get here, but it's the project that taught me the most about building systems rather than just building a single scene.",
        ],
      },
      {
        heading: "Li Junyu",
        level: 3,
        body: ["Solo build."],
      },
    ],
    stack: ["Godot", "GDScript"],
    tags: ["Godot", "Pixel Art", "HTML5"],
    links: [
      { label: "Play on itch.io", href: "https://j12-j12.itch.io/momo-the-curse" },
      { label: "Code", href: "https://github.com/jimmylijy12/momo-the-curse" },
    ],
    images: [{ src: "/projects/momo-the-curse/1-screenshot.png", width: 3456, height: 2234 }],
    highlight: "Free to play in your browser",
    summary:
      "A horror roguelike in Godot with procedurally generated levels and an IK-rigged monster that hunts you.",
    facts: [
      { label: "Role", value: "Solo: design, code and art" },
      { label: "Engine", value: "Godot (GDScript)" },
      { label: "Result", value: "Published on itch.io, playable in the browser" },
    ],
    gallery: ["/projects/momo-the-curse/2-screenshot.png"],
  },
  {
    slug: "a-real-mans-game",
    title: "A Real Man's Game",
    category: "Game · Unity",
    description:
      "A 1v1 online boxing game made in Unity. Two players join with a room code and try to knock each other off the map.",
    longDescription: [
      "A Real Man's Game is a free 1v1 multiplayer fighting game where two friends settle the score once and for all. Trade jabs, hooks, kicks and haymakers until one player is knocked out.",
    ],
    writeup: [
      {
        heading: "Why a Boxing Game",
        body: [
          "This was the first game I ever tried to make. I used to play Hajime no Ippo on PSP, a boxing game, and I found its animations pretty funny, so I wanted my first project to be a fighting game with that same mix of fun and slapstick rather than something serious.",
          "Before writing a single line of code I researched engines and languages for a while and landed on Unity, mostly for its beginner-friendly guides and the sheer amount of community asset packs available. For a first game, being able to lean on other people's tutorials and assets mattered more than picking the theoretically best engine.",
        ],
      },
      {
        heading: "The Active Ragdoll That Wasn't",
        image: {
          src: "/projects/a-real-mans-game/hit-reaction.jpg",
          width: 1400,
          height: 789,
          alt: "One boxer reeling backward mid hit-reaction inside the ring, physics taking over from animation",
        },
        body: [
          "My original plan was an active ragdoll, something in the spirit of Half Sword, where the entire fight is driven by physics instead of canned animations. I watched a lot of tutorials on it. In practice it was brutal: configuring every joint, tuning collision bodies, aligning body parts, setting weights, wiring up rigidbodies, all of it kept fighting me, and a small change in one joint would break three others. The active ragdoll assets that existed on the Unity Asset Store to shortcut this were paywalled.",
          "So I pivoted, not away from ragdoll physics entirely, but away from using it for the whole fight. Movement and attacks stayed fully animated. Physics only takes over for hit reactions and death, which still gets the funny, out-of-control ragdoll effect I originally wanted, just scoped to the moment it actually matters.",
        ],
      },
      {
        heading: "Blending Animation Into Physics",
        level: 3,
        body: [
          "The hit-reaction system flips every rigidbody on the skeleton from kinematic to dynamic the instant a punch lands, applies an impulse force to the hips in the direction of the hit, and lets physics ragdoll the body for a short window. After that window, instead of snapping back to the animator, it captures each bone's current physics position and rotation, hands control back to the animator, and Lerps and Slerps every bone from its ragdoll pose back to the animation pose over half a second. Snapping straight back looked worse than the ragdoll itself, so that blend is what actually sells the effect.",
          "If the hit brings health to zero, that blend-back never happens. The body stays in physics-driven ragdoll permanently, which is the death animation: not an animation at all, just gravity finishing the job.",
        ],
      },
      {
        heading: "Animating a Fighter From Mixamo",
        image: {
          src: "/projects/a-real-mans-game/kick.jpg",
          width: 1400,
          height: 780,
          alt: "Two boxers mid-fight, one throwing a kick, inside the ring",
        },
        body: [
          "With the fighting itself back to being animation-driven, I mapped each keyboard and mouse input, left click, right click, Q, E, F, to a trigger on the animator and assigned a Mixamo animation to each one: jabs, kicks, blocks, idle. Wiring up an animator state machine properly, exit times, transition conditions, which triggers cancel which animations, taught me more about how animation actually works in a game engine than anything else in this project.",
          "Each attack only counts as a hit for a short active window (a quarter to a third of a second) after it's thrown, and a hitbox checks the name of whatever collider it touched to figure out whether it landed on the head or body, and whether the attacker used a fist or a foot, before reporting that back to deal damage.",
        ],
      },
      {
        heading: "Camera and Movement: Knowing When to Stop Building It Yourself",
        body: [
          "I built a custom orbit camera and movement controller first, paired with the Mixamo animations. It never quite synced with the animations properly and would sometimes glitch the camera straight through the floor. Rather than keep debugging it, I imported a free third-person camera asset from the Unity Asset Store and spent a few days merging it with my own fighter controller script, which meant redoing the moveset with a new set of animations to match how the imported controller expected movement to look. The original camera script is still sitting in the project, fully commented out, as a reminder of the version that didn't work.",
        ],
      },
      {
        heading: "Lock-On Combat, Hajime no Ippo Style",
        body: [
          "The fighter controller locks onto the opponent and strafes around them the way a boxing game should, rotating smoothly to always face them while you circle, rather than a free-roam third-person camera. That lock only releases into normal free movement once the opponent is dead, which was a small detail worth getting right since it's the part directly inspired by the PSP game that started this whole project.",
        ],
      },
      {
        heading: "Multiplayer: Choosing a Netcode, Then Debugging It For Days",
        body: [
          "Getting two players fighting on separate devices was the hardest part of the whole project by a wide margin. Unity had two competing multiplayer solutions at the time, an older deprecated one and Netcode for GameObjects as its replacement, and figuring out which one to actually commit to took its own round of research before any networking code got written.",
          "Hosting runs through Unity's Relay service: the host generates a short join code, the other player types it in, and Relay handles routing the connection so neither of us had to deal with port forwarding just to test a fight between two houses. For testing without needing a second person every time, I used ParrelSync to run a cloned Unity Editor instance locally, so I could host in one window and join as a second player in the other before ever bothering a friend to test with me.",
        ],
      },
      {
        heading: "The Bug Where I Could Control My Friend's Character",
        level: 3,
        body: [
          "The first real test with a friend went through exactly the stages you'd expect from someone's first networked game: he couldn't join the lobby at all, then he could join but couldn't see me standing across the ring, then he could join and see me, but my keyboard was moving both of our characters at once. That last one turned out to be the interesting bug: every fighter instance was reading raw keyboard input, not just the one the local player actually owned. The fix was gating all input reading behind an ownership check, so only the fighter you actually control on your machine ever listens to your keyboard. It's a one-line guard clause in hindsight, but it took real trial and error, and several failed test sessions with my friend, to find.",
        ],
      },
      {
        heading: "Server-Authoritative Damage",
        level: 3,
        body: [
          "Once ownership was fixed, damage still needed to be trustworthy between two machines that don't fully trust each other. A hit doesn't apply damage locally: it sends a request to the server, which is the only side allowed to actually subtract health, resolve blocking, and decide if that hit was fatal, then broadcasts the resulting animation and sound to both players. Health and death state are readable by both players but writable only by the server; whether you're blocking is writable only by you. That split is what stops either player's client from just deciding they didn't get hit.",
        ],
      },
      {
        heading: "What Shipping This Taught Me",
        level: 3,
        callout: {
          title: "Three things I'd do again",
          items: [
            "Pivot early when a stretch goal fights back this hard. Scoping the ragdoll down to hit reactions and death kept the funny effect I wanted without needing to solve full active-ragdoll physics.",
            "A free camera asset was worth more than my pride. Days of fighting my own camera script taught me less than an afternoon spent integrating one that already worked.",
            "Almost every multiplayer bug that looks mysterious is an ownership check away from making sense. \"Why can I control their character\" and \"why didn't that hit register\" were both, in the end, the same category of bug.",
          ],
        },
        body: [],
      },
      {
        heading: "Tech Stack",
        body: [],
        table: {
          headers: ["Layer", "Technology"],
          rows: [
            ["Engine", "Unity, C#"],
            ["Animation", "Mixamo motion capture clips, Unity Animator state machine"],
            ["Physics", "Unity ragdoll (Rigidbody/Collider kinematic blending)"],
            ["Multiplayer", "Unity Netcode for GameObjects, Unity Relay, Unity Authentication"],
            ["Local testing", "ParrelSync (cloned Editor instances)"],
            ["Camera & movement", "EasyStart Third Person Controller (Unity Asset Store)"],
            ["Distribution", "itch.io, Windows build"],
          ],
        },
      },
      {
        heading: "Conclusion",
        body: [
          "A Real Man's Game is live on itch.io, free to download and play. It's my first ever game, built from a PSP boxing game I liked, an active ragdoll idea that turned out to be too hard, and a multiplayer implementation that broke in three distinct ways before it worked. I'm genuinely proud of it, and it's the project that got me hooked on game development in the first place.",
        ],
      },
      {
        heading: "Li Junyu",
        level: 3,
        body: ["Solo build, first game."],
      },
    ],
    stack: [
      "Unity",
      "C#",
      "Mixamo",
      "Netcode for GameObjects",
      "Unity Relay",
      "ParrelSync",
    ],
    tags: ["Unity", "C#", "Multiplayer"],
    links: [{ label: "Play on itch.io", href: "https://j12-j12.itch.io/a-real-mans-game" }],
    images: [{ src: "/projects/a-real-mans-game/hero-punch.jpg", width: 1400, height: 743 }],
    highlight: "Online 1v1 multiplayer",
    summary:
      "A 1v1 online boxing game in Unity with server-authoritative combat.",
    facts: [
      { label: "Role", value: "Solo, my first game" },
      { label: "Engine", value: "Unity (C#)" },
      { label: "Result", value: "Published on itch.io" },
    ],
    gallery: ["/projects/a-real-mans-game/kick.jpg", "/projects/a-real-mans-game/hit-reaction.jpg"],
  },
  {
    slug: "dailylog",
    title: "DailyLog",
    category: "Web App · SaaS",
    description:
      "A journaling web app with one page per day for notes, todos, photos and highlights. Built solo, with paid plans through Stripe.",
    longDescription: [
      "DailyLog gives every day its own page: journal entries, todos with due dates, photos, and highlights worth remembering, all in one place instead of split across a notes app, a to-do app, and a camera roll.",
    ],
    writeup: [
      {
        heading: "Why I Built This",
        body: [
          "I wanted to journal, but every app made me choose: a notes app for writing, a to-do app for tasks, a separate camera roll for photos worth keeping. None of them talked to each other, and switching between three apps to capture one day killed the habit before it started.",
          "DailyLog is the tool I actually wanted: one page per day, everything about that day living on it. It started as something I built for myself and turned into a real product, with a trial, subscriptions, and actual users, not just a personal script.",
        ],
      },
      {
        heading: "One Calm Page Per Day",
        image: {
          src: "/projects/dailylog/day.jpg",
          width: 1400,
          height: 875,
          alt: "DailyLog Today page showing a todo list, a journal entry titled Long day debugging, and a highlights section",
        },
        body: [
          "Every day is one page: todos at the top, journal entries in the middle, highlights at the bottom. Writing a journal entry, checking off a todo, and jotting a highlight all happen on the same screen, in the same flow, instead of context-switching into a different tool for each one.",
          "A day only exists once something happens on it. The sidebar's day list, the streak count, and the calendar are all derived from the union of days that have a todo, a journal, or a highlight, there's no separate concept of a day being created that has to stay in sync with what's actually on it.",
        ],
      },
      {
        heading: "Optimistic Updates, Debounced Autosave",
        body: [
          "Checking off a todo, deleting a highlight, or reordering anything updates the local state immediately and writes to Supabase behind it, so the UI never waits on a round trip for something that small. If the write fails, the error surfaces in a dismissible banner and the app re-syncs from the database, so a failed optimistic update can't leave the UI quietly showing something that was never actually saved.",
          "Journal writing is the one place that gets debounced instead of instant: every keystroke updates local state right away, but the save to Supabase waits 600ms after the last keystroke, with one automatic retry on a transient failure. Autosave deliberately doesn't re-sync from the database on failure the way other mutations do, since that would blow away whatever the user has typed since the failed save was scheduled.",
        ],
      },
      {
        heading: "Resize, Upload, Then Insert",
        image: {
          src: "/projects/dailylog/journal-detail.jpg",
          width: 1400,
          height: 875,
          alt: "DailyLog journal entry titled Weekend trip with two attached photos",
        },
        body: [
          "Photos get resized client-side on a canvas before they ever leave the browser, capped at 1280 pixels on the long edge and re-encoded as JPEG, the same tradeoff as every other image upload on this site: a phone photo's full resolution buys nothing once it's a thumbnail in a journal entry, it just slows the upload down.",
          "The upload itself is ordered deliberately: the resized image goes to Supabase Storage first, and only once that succeeds does a row get inserted linking it to the journal entry. If the database insert fails after the file already uploaded, the orphaned file gets cleaned up immediately rather than left pointing at nothing. Deleting a photo reverses that order on purpose, the database row goes first and the storage file second, so a failed delete never leaves a database row pointing at a file that's already gone.",
        ],
      },
      {
        heading: "A Private Proxy for Every Photo",
        level: 3,
        body: [
          "Journal photos aren't served from a public bucket or a signed URL, every request for one goes through a proxy route that checks the caller is signed in, then checks that the first segment of the requested storage path matches the caller's own user ID, since photos are namespaced by who uploaded them. Anyone trying to fetch another user's photo by guessing or editing a storage path gets a 403, and a path containing `..` gets rejected outright. The route is also rate-limited to a generous 300 requests per 5 minutes per user, high enough that scrolling through a day full of photos never hits it, but enough of a backstop that a scripted client can't hammer it for free.",
        ],
      },
      {
        heading: "The Streak Is Never Stored",
        level: 3,
        body: [
          "The streak counter shown in the sidebar isn't a number sitting in the database that has to be incremented, decremented, and kept in sync, it's recalculated on every render from the same set of active days as everything else: start from today (or yesterday, if nothing's happened yet today), and count backward for as long as each preceding day has at least one todo, journal, or highlight on it. Deleting the thing that made yesterday count, or backdating a task, updates the streak automatically, because it was never anything but a derived value in the first place.",
        ],
      },
      {
        heading: "Everything Searchable, Two Keys Away",
        image: {
          src: "/projects/dailylog/search.jpg",
          width: 1400,
          height: 875,
          alt: "DailyLog Cmd+K command palette showing recently viewed items and keyboard navigation shortcuts",
        },
        body: [
          "Cmd+K opens a command palette over journals, days, and navigation, the same pattern Linear and Notion use, with recently viewed items surfaced first. Underneath it, the app also runs a small Vim-style keyboard layer: press g, then a second key within a second and a half, to jump straight to Today (t), Upcoming (u), Journals (j), Highlights (h), or Calendar (c), plus q to start a new journal entry and m to toggle the sidebar, none of which fire while an input or textarea actually has focus.",
        ],
      },
      {
        heading: "Journals and a Calendar, Not Just a List",
        image: {
          src: "/projects/dailylog/journals.jpg",
          width: 1400,
          height: 875,
          alt: "DailyLog Journals grid showing five entries with thumbnails for the ones that have attached photos",
        },
        body: [
          "Journals have their own grid view sorted by last edit, with a thumbnail preview for any entry that has photos attached, and a Calendar view lays every todo, journal, and highlight out across the month at once so a single glance answers \"what happened that week\" without opening each day individually. Both are just different lenses over the exact same underlying data as the day page, nothing about a journal entry changes depending on which view you're looking at it from.",
        ],
      },
      {
        heading: "Themes You Can Actually Make Your Own",
        image: {
          src: "/projects/dailylog/theme-picker.jpg",
          width: 1400,
          height: 875,
          alt: "DailyLog theme settings showing eight named presets, light/dark/system appearance, and nine accent colors",
        },
        body: [
          "Appearance and accent color are independent settings, nine accent colors across light, dark, or system mode, plus eight named one-click presets (Cream, Rose, Forest, Ocean, Orchid, Ember, Midnight, Lagoon) that bundle a mode and an accent together for anyone who'd rather pick a vibe than tune two settings separately. All of it is stored in localStorage rather than the database, since it's a per-device display preference, not data that needs to sync or survive a device switch.",
        ],
      },
      {
        heading: "One Click, Different Mood",
        level: 3,
        image: {
          src: "/projects/dailylog/dark-mode.jpg",
          width: 1400,
          height: 875,
          alt: "DailyLog Today page in the Midnight dark theme with an indigo accent color",
        },
        body: [
          "Midnight, one of the dark presets, swaps in an indigo accent instead of the default orange. Same layout, same data, a completely different feel, which is really the point of separating theme from content in the first place.",
        ],
      },
      {
        heading: "A 24-Hour Trial, Enforced Server-Side",
        level: 3,
        body: [
          "Every account gets a 24-hour free trial before the app locks behind a Stripe subscription, no credit card required to start. The trial window itself is set once, server-side, at signup, and enforced by row-level security on the data tables, not just checked client-side, so the client-side hook mirrors that value for the UI rather than being the actual gate. A `NEXT_PUBLIC_PAYWALL_ENABLED` kill switch env var exists specifically for turning the whole paywall off while billing infrastructure is still being worked on, without needing a code change to do it.",
          "The trickiest part of the whole billing flow was timing, not logic: Stripe redirects back to the app the instant checkout succeeds, but the webhook that actually marks the subscription active in the database can land a beat later, longer in production than it ever did testing locally with the Stripe CLI. Flashing the paywall at someone who just paid would be a bad look, so a successful checkout instead polls the subscription status every 1.5 seconds for up to 45 seconds before giving up and showing a manual retry, giving the webhook room to land without the user ever seeing a false rejection.",
        ],
      },
      {
        heading: "What Held Up",
        level: 3,
        callout: {
          title: "Three things that made this feel like a real product",
          items: [
            "Optimistic UI everywhere except the one place it would actively hurt (journal autosave), rather than applying the same pattern uniformly regardless of what's actually being edited.",
            "A derived streak instead of a stored counter. Nothing to keep in sync means nothing can drift out of sync.",
            "Trusting the client for UI state, never for the trial window or the paywall gate. Row-level security enforces the real boundary; the client just mirrors it.",
          ],
        },
        body: [],
      },
      {
        heading: "Tech Stack",
        body: [],
        table: {
          headers: ["Layer", "Technology"],
          rows: [
            ["App", "Next.js, React, TypeScript, Tailwind CSS"],
            ["Auth", "Clerk"],
            ["Database & Storage", "Supabase (Postgres, Storage), row-level security"],
            ["Payments", "Stripe (subscriptions, webhooks, customer portal)"],
            ["Monitoring", "Sentry"],
            ["Deployment", "Vercel"],
          ],
        },
      },
      {
        heading: "Conclusion",
        body: [
          "DailyLog is live at daily-log.app. What started as wanting one page instead of three separate apps turned into the most complete product I've shipped: real billing, real auth, real monitoring, and a genuinely calm place to write down a day.",
        ],
      },
      {
        heading: "Li Junyu",
        level: 3,
        body: ["Solo build."],
      },
    ],
    stack: ["Next.js", "TypeScript", "React", "Tailwind CSS", "Clerk", "Supabase", "Stripe", "Sentry", "Vercel"],
    tags: ["Next.js", "TypeScript", "Stripe"],
    links: [
      { label: "Visit site", href: "https://daily-log.app" },
      { label: "Code", href: "https://github.com/jimmylijy12/dailylog" },
    ],
    images: [{ src: "/projects/dailylog/hero.jpg", width: 1400, height: 875 }],
    highlight: "Live SaaS · solo build",
    summary:
      "A one-page-per-day journaling product with real-time autosave and Stripe billing.",
    facts: [
      { label: "Role", value: "Solo: product, design and code" },
      { label: "Result", value: "Live product with paid plans via Stripe" },
    ],
    gallery: ["/projects/dailylog/day.jpg", "/projects/dailylog/calendar.jpg", "/projects/dailylog/journals.jpg"],
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

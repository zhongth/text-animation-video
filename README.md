# Text Animation Studio

Text Animation Studio is a Next.js app for turning short text into premium animated video previews, with local MP4 export support for development.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS v4 + CSS variables
- Framer Motion for live-edit animations
- Remotion Player for timeline-style preview playback
- Vitest + Testing Library + Playwright for test coverage

## MVP Features

- Hero 16:9 preview canvas (1920x1080)
- Single chat-style text input with 40-character hard cap
- 13 curated animation presets
- Background and text color pickers
- Contrast ratio warning (non-blocking)
- Preview mode with 3s / 60fps Remotion playback
- Single-play behavior with `Replay from start`
- URL query persistence (`t`, `p`, `bg`, `fg`)
- Local server-side MP4 render + download (`POST /api/render-video`)

## Animation Presets

1. `fade-up`
2. `stagger-letters`
3. `elastic-rtl`
4. `fade-through`
5. `blur-reveal`
6. `gradient-sweep`
7. `highlight-sweep`
8. `encrypted-decode`
9. `split-rise`
10. `connected-morph`
11. `flip-in`
12. `scale-pop`
13. `wipe-reveal`

## Scripts

```bash
npm run dev
npm run lint
npm run test
npm run build
npm run test:e2e
```

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## E2E Notes

Playwright is configured to run against a dedicated dev server on port `4012` to avoid conflicts with other local Next.js projects.

If browsers are missing:

```bash
npx playwright install chromium
```

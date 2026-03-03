# Text Animation Studio

Text Animation Studio is a client-side Next.js app for turning short text into premium animated video previews.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS v4 + CSS variables
- Framer Motion for live-edit animations
- Remotion Player for timeline-style preview playback
- Vitest + Testing Library + Playwright for test coverage

## MVP Features

- Hero 16:9 preview canvas (1920x1080)
- Single chat-style text input with 40-character hard cap
- 10 curated animation presets
- Background and text color pickers
- Contrast ratio warning (non-blocking)
- Preview mode with 3s / 60fps Remotion playback
- Single-play behavior with `Replay from start`
- URL query persistence (`t`, `p`, `bg`, `fg`)

## Animation Presets

1. `fade-up`
2. `stagger-letters`
3. `typewriter`
4. `blur-reveal`
5. `gradient-sweep`
6. `encrypted-decode`
7. `split-rise`
8. `flip-in`
9. `scale-pop`
10. `wipe-reveal`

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

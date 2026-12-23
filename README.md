# Rome's World

A dark, minimalist soccer-focused personal website built with Next.js, React, and TypeScript.

## Head Soccer

An original side-view arcade soccer game. Play 60-second matches, jump for headers, slide along the pitch, and use a rechargeable power shot.

- Quick Match: choose or change Rookie, Pro, or Elite CPU difficulty before or during a solo match. CPU levels differ in reaction time, movement speed, shot strength, and tactics.
- Local 1v1: two humans share a keyboard.
- Cup Match: win three rounds against increasingly challenging CPU opponents.
- Draws are resolved with Rock, Paper, Scissors. Both local players choose privately in sequence; repeat matching choices.
- On-screen buttons for touch devices. Optional synthesized sounds for kickoff, jumps, slides, kicks, power shots, goals and full time. Click Sound Off to enable and hear a confirmation tone.

## Controls

| Action | Player 1 | Player 2 (local) |
|---|---|---|
| Run | Left / Right arrows | J / L |
| Jump | Up arrow | I |
| Slide | Down arrow | K |
| Normal shot | A | F |
| Power shot | S | G |

Power shots recharge in four seconds. Escape pauses a running match.

## Run locally

Use Node.js 22.6 or later (Next.js 16 requires Node.js 20.9+).

```bash
yarn install
yarn dev
```

Open http://localhost:3000. Run `yarn lint`, `yarn tsc --noEmit`, and `yarn build` to check code quality, types, and the production build. Next.js 16 uses Turbopack by default.

Run the physics unit tests with Node.js 22.6 or later: 

`node --experimental-strip-types --test tests/*.test.mjs`

## Online multiplayer

Online 1v1 is not connected yet. It needs a realtime room/signaling service so separate browsers can exchange player input and game state. No online services or account credentials are required for the current local modes.

## Mobile and fullscreen
Choose Fullscreen in the match toolbar for an edge-to-edge game view. Browsers supporting element fullscreen use it; other browsers use a viewport-filling fallback. On landscape phones in solo/cup mode, movement is on the left, shooting on the right, and the pitch stays visible between them. Portrait and local games keep controls directly below the pitch.

CPU kickoffs randomly switch between four opening tactics, without the same style repeating after a goal. Pro and Elite aim shots below the crossbar, lob over stationary defenders, and recover toward midfield after fast shots.

## Rome's soccer journey
`app/soccer-journey.ts` lists Rome's teams. The first chapter links to the official Ballerz FC teams page (Spanish Fork Boys U9, District, Coach Jorge Chacon). Add new chapters as his soccer journey develops.

## Soccer skills library

Visit `/skills` for illustrated technique guides, animated practice drills, and curated YouTube tutorials. Add or edit skills in `app/skills/skills-data.ts`. Each entry uses a matching `public/skills/<id>.png` poster and `<id>.gif` animation. GIFs are original diagrams; regenerate them with `python scripts/generate-skill-gifs.py` (Python 3 and Pillow required only for generation, not for the Next.js site).

## 3D motion
The homepage ball uses a lightweight Canvas renderer with a real 32-panel spherical mesh; no 3D library or extra assets are required. Animation pauses offscreen, in background tabs, or with the motion control, and respects the browser's reduced-motion preference. Card transitions are disabled for reduced-motion users.

The homepage also includes a GSAP ScrollTrigger match story. Scroll to scrub through the build-up, dribble, shot and goal; scrolling backwards rewinds the play. It falls back to a compact static illustration for reduced-motion preferences and short viewports. The playable Head Soccer game remains separate. The All about the pitch section uses three miniature tactics boards with scroll-linked ball paths for shooting, dribbling and teamwork; the illustrations stay static with reduced motion.

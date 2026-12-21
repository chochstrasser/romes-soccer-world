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

```bash
yarn install
yarn dev
```

Open http://localhost:3000. Run `yarn build` to check a production build.

Run the physics unit tests with Node.js 22.6 or later: 

`node --experimental-strip-types --test tests/*.test.mjs`

## Online multiplayer

Online 1v1 is not connected yet. It needs a realtime room/signaling service so separate browsers can exchange player input and game state. No online services or account credentials are required for the current local modes.

# Rome's World

A dark, minimalist soccer-focused personal website built with Next.js, React, and TypeScript.

## Features
- Soccer-focused landing page for Rome
- Responsive layout
- Head Soccer arcade game
- One-player mode against a computer opponent
- Two-player local mode on one keyboard
- 60-second matches and rock-paper-scissors tie-breaker

## Run locally

Install dependencies with Yarn, then start the development server:

```bash
yarn install
yarn dev
```

Open http://localhost:3000.

## Controls

Player 1: Arrow keys to move, A for a normal kick, S for a power kick.

Local Player 2: W/A/S/D to move, F for a normal kick, G for a power kick.

## Online multiplayer

Online 1v1 is not connected yet. It needs a realtime room/signaling service so two separate browsers can exchange player input and game state. A free Supabase Realtime project is a suitable next step; this requires creating a Supabase project and adding its public URL/key to the app.

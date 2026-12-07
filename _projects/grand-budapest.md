---
title: Grand Budapest
year: 2026
order: 3
summary: The Grand Budapest Hotel as a scroll-driven cross-section of the hotel. An elevator takes you through the film.
stack: [TypeScript, Vite, GSAP]
repo: ahmetkorkmaz3/grand-budapest
demo: https://ahmetkorkmaz3.github.io/grand-budapest/
---

## What it does

The site shows *The Grand Budapest Hotel* (Wes Anderson, 2014) as a cross-section of the hotel. Each floor is one part of the film. Each room is one scene. You scroll, and an elevator takes you from floor to floor.

## How it works

- The frame changes its aspect ratio with the era: 2.39:1 for 1968 and 1.37:1 for 1932. The palette changes at the same time.
- The tour has 31 stops and four transitions: ratio, zoom, whip pan and elevator.
- Scroll controls each transition. Scroll back and the transition plays in reverse.
- The keyboard works on each stop. Press G to show the framing grid.
- With `prefers-reduced-motion`, all transitions become short fades.

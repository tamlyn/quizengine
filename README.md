# Quiz Runner

A 3D endless runner quiz game built with React Three Fiber, targeting iPad. Players run forward automatically along a four-lane track, approaching gates that display possible answers to a question shown at the top of the screen. Swipe or tap to switch lanes and run through the correct gate.

**Live at [quizengine.pages.dev](https://quizengine.pages.dev/)**

## Gameplay

- The player auto-runs forward through sets of four answer gates
- Correct gate: score points, build a streak, speed up
- Wrong gate: lose a life, reset streak, slow down
- Three consecutive wrong answers ends the run
- Combo multiplier increases with streak length (2x at 3, 3x at 5, 4x at 10)

### Power-ups

Collectible items spawn between gates:

- **Shield** (blue) — forgives one wrong answer
- **Magnet** (yellow) — highlights the correct gate for the next question
- **Double points** (red) — 2x score multiplier for the next 5 correct answers

### Environments

The track environment changes as your score increases:

- Grassy field with trees (start)
- Desert with cacti (500+ points)
- Snowy landscape with rocks (1500+ points)

## Content

Questions are data-driven from `src/data/french-vocab.ts`. The current pack teaches French vocabulary across 12 progressive levels:

1. Seasons (French to English, then English to French)
2. Weather words added progressively
3. House vocabulary added progressively
4. All words mixed

Each level presents words with distractors drawn from the same pool. The system is designed to be swapped out for different subjects.

## Controls

- **iPad**: swipe left/right to change lane, or tap left/right half of screen
- **Keyboard**: arrow keys or A/D

# The Lagos Examination — Candidate 13

A browser-based, first-person psychological deduction mystery set inside a sealed examination chamber. The player investigates eight candidates, gathers evidence, compares conflicting accounts, and makes a final judgment about the examination and the people behind it.

The project is built with Three.js, native JavaScript ES modules, and a small custom game-engine layer.

## The experience

You wake as Candidate 13 in a room with eight other candidates. The examination appears simple, but the blank paper, security terminal, evidence cabinet, observation window, and candidates' accounts suggest that the real test is about institutional power, evidence, and personal judgment.

The current game loop is:

1. Read the instructor's opening briefing.
2. Explore the chamber and inspect its interactive objects.
3. Interview candidates and record their clues.
4. Review candidate dossiers, clues, and contradictions in the notebook.
5. Submit a three-part judgment before the countdown expires.

The game starts with a **12-minute countdown**. The final verdict considers the player's interpretation of the exam, the selected suspect or institutional explanation, the evidence recorded, and the chosen final action.

## Current features

- First-person movement and mouse-look in a custom Three.js chamber.
- Eight scripted candidate characters with authored profiles, dialogue, and clue associations.
- Interactive examination objects, including the monolith, security terminal, evidence cabinet, override panel, water dispenser, and examination paper.
- Notebook views for the case overview, candidate dossiers, clues, and contradictions.
- A timed investigation and multi-step final judgment.
- Ambient audio and browser-based speech synthesis for instructor and candidate dialogue.
- Evidence checks for the final suspect selection, with automated tests for the judgment rules.

## Controls

| Input | Action |
| --- | --- |
| W / A / S / D | Move |
| Mouse | Look around |
| E or Space | Interact with the highlighted object |
| Tab or J | Open / close the case notebook |
| Escape | Close an open panel or pause / resume |

Mouse-look and pointer-lock behaviour may vary by browser. The game remains playable with the available movement and interaction controls.

## Run locally

Use a current Node.js installation.

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal. To create a production build:

```bash
npm run build
```

Run the judgment-rule tests with:

```bash
npm test
```

The test suite uses Node's built-in test runner and does not require a separate test framework.

## Project structure

| File / directory | Responsibility |
| --- | --- |
| `index.html` | Browser entry point and local Three.js import map |
| `game.js` | Scene setup, game state, UI, interactions, timer, and game flow |
| `gameRules.js` | Evidence-aware final-judgment rules |
| `candidates.js` | Candidate models and animation |
| `candidatesData.js` | Candidate profiles, authored dialogue, and clue IDs |
| `prelude-lines.js` | Opening briefing and subtitle data |
| `speechSystem.js` | Browser speech-synthesis configuration |
| `ambientAudio.js` | Ambient audio |
| `environmentProps.js` | Custom 3D room props |
| `engine/` | Reusable rendering, input, lighting, movement, UI, and audio helpers |
| `tests/` | Automated tests for the final-judgment rules |

Three.js is resolved through the local `vendor/` import map, so the runtime does not need to fetch the Three.js package from a public CDN.

## Technical and product boundaries

- Candidate dialogue and clue text are authored in the source files. The current game does **not** use live LLM-generated conversations or a remote AI inference service.
- Spoken dialogue uses the browser's Web Speech API. The selected voice and accent depend on the voices installed and exposed by the user's operating system and browser; a particular regional accent is not guaranteed.
- The current project is a client-side game prototype. The reviewed runtime does not include player accounts, cloud save synchronisation, multiplayer, or a leaderboard.
- The automated tests cover the judgment rules. They do not replace browser-based testing of rendering, controls, audio, or the complete player journey across devices.

## Manual QA checklist

- Confirm the opening briefing says twelve minutes and the HUD begins at 12:00.
- Start, pause, resume, and restart a session.
- Interview candidates and verify that each selected question adds the expected clue once.
- Confirm the notebook displays collected clues and contradiction entries.
- Try the final judgment with a supported suspect and enough evidence.
- Try the final judgment with an unsupported suspect and confirm that the accusation is not accepted.
- Confirm the submit, expose, and walkout choices produce coherent endings.

## Status

This repository is an evolving prototype. Review the source and run the local checks before treating a build as production-ready.

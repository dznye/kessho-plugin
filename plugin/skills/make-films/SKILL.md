---
name: make-films
description: Make, change, check and render animated films in Kessho Studio. Use when somebody wants an animated video, short, reel, cartoon or 3D scene made or fixed with Kessho, names a Kessho film folder, or wants a video's camera and rhythm copied into their own film.
---

# Films with Kessho Studio

Kessho Studio is a Windows app. A film is a folder of small readable files that you and the person change together.

## Two ways in

1. **The `kessho` command** (works with the app closed, short text answers). Prefer this.
   It is `kessho.cmd`, next to `Kessho Studio.exe`. If you do not know where that is, ask the person. No Node install is needed for it.
2. **The `kessho` MCP tools** (drive the app that is open). Needs Node.js, and the app must be open when the session starts; reconnect the server if only one tool shows.

Without the app there is nothing to run: say so. Do not pretend a film was made.

## Make a film

```bash
kessho new my-film && cd my-film
kessho tell "add Pia; add Mo; add a shot; Pia says “Where is it?” in shot 1"
kessho show                 # the film as text; show Mo, show shot 2
kessho look "shot 1"        # what the picture shows, in words
kessho check                # mistakes with place and time; --fix repairs what it can
kessho render --look preview
```

Read `AGENTS.md` in the film folder first. `kessho help` lists every command, `kessho tools <word>` every tool.

## Work so the person stays in charge

- Make a draft, then change only what was asked. Do not build the film again: the person may have changed it.
- Run `kessho check` before every render. Look at pictures (`kessho picture 2`, `kessho strip`) only when words are not enough.
- Every change is saved as a version. `kessho log`, `diff`, `back <n>`, `compare <n> <m>`.
- To try something risky: `kessho branch name`, then `kessho switch main` and `kessho merge name`.
- The person opens the same folder in the app (`kessho open`) and fixes arms, layers and lines by hand.

## A new style

`kessho learn video.mp4 --name night_bus -o shots.png`, look at `shots.png` once, correct the shot sizes in `pieces/night_bus.json`, then `kessho apply night_bus`.
It copies camera, rhythm and colours as numbers, never the pictures, sound or characters. Do not copy another person's characters or footage.

## Honest limits

- How close a learned shot is, is a guess; very fast close-ups are only partly followed.
- Films stay on this computer. There is no online sharing or live editing between computers.
- Voices come from the computer. Before a film is used to advertise, check that its voices and characters allow that.

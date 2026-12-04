# Video slots and seamless loop prompts

Footage makes a page feel expensive, but the page must never depend on it. Each slot has a drawn or code-driven stand-in; the video fades in over it only once it can play.

## Contents
1. Slot markup and behaviour
2. Planning the slots
3. The seamless loop method
4. Writing the prompts
5. Export
6. Code loops

## 1. Slot markup and behaviour

```html
<div class="scene">
  <div class="scene-fallback" data-slot="Video slot V1 · hero"></div>   <!-- drawn stand-in -->
  <video data-video="media/hero.mp4" data-video-portrait="media/hero-portrait.mp4"
         muted loop playsinline preload="none" aria-hidden="true"></video>
</div>
```

motion-kit handles the rest: loads within 300 px of the screen, sets `preload = "auto"` and calls `load()` (with `preload="none"` alone, `canplay` never fires), adds `.is-live` on `canplay`, plays, pauses off screen, and does nothing under reduced motion. Tall screens get the portrait file. A missing file simply leaves the stand-in, so check pages before the footage exists and expect "missing file" notes from the check script.

- Keep a scrim between video and text (a gradient overlay) so copy stays readable on any frame.
- Decorative video is `aria-hidden`; if it carries meaning, add a text description nearby.
- Label stand-ins with the slot name so whoever supplies the footage knows what goes where.

## 2. Planning the slots

For each slot write down: file name, aspect ratio, what sits on top (headline centred, caption bottom-left) and therefore which part of the frame must stay calm, and whether it loops. Typical set: hero (16:9 plus its own 9:16), one wide scene band (16:9 or 21:9), two or three 3:4 portraits for a split screen, a closing scene. The interface carries little colour, so the footage carries the palette: state it in every prompt.

## 3. The seamless loop method

Works with any image model plus any image-to-video model that accepts both a first and a last frame.

1. **Still first.** Generate one still at the slot's aspect ratio, at 2k or better.
2. **Animate with the same still as first and last frame.** Give the video model that still as both the start and the end image; about 8 s, 1080p, audio off. The clip ends on the frame it began with.
3. This only works for motion that can return to where it began: things flowing past, drifting, breathing, flickering, rippling, with the camera locked off. A camera move, a subject walking away, a pour that empties, or anything that changes state can't end on its first frame. Rewrite those as ambient motion (an endless train spanning the frame instead of one train crossing; a suitcase standing in drifting dust instead of a traveller walking).

Use whichever generator is available in the session (a CLI, an MCP tool, a web app). Model names, flags and supported aspect ratios change often, so read the tool's current help before writing the command, and confirm that the chosen video model takes an end frame: without one, the loop will not close.

## 4. Writing the prompts

Write two prompts per slot.

- **Still:** subject, place, time of day, composition (where the calm area is), lens (35 mm, 50 mm), palette in words ("cold teal with one warm amber window"), grain, mood. People seen from behind or in part. Plain unbranded surfaces: blank signs, unmarked vehicles in one colour.
- **Motion:** only ambient motion, what moves and in which direction, how fast ("slowly", "steadily"), what stays still, then "The camera is locked off, with no cuts. A seamless loop."
- Phrase positively (describe what is there); lists of things to avoid tend to summon them.
- Generate a tall version from its own tall still rather than cropping the wide one.

Example (sauna hero):
- Still: "Dawn in winter on a wooden harbour jetty. A swimmer seen from behind, shoulders steaming in the cold air, stands at the ladder above dark green-grey sea. A small timber sauna hut with a glowing window at the end of the pier, cranes faint in the mist. Cinematic, 35 mm, cold teal palette with one warm amber window, film grain."
- Motion: "Thick steam rises and curls off the swimmer's shoulders, small waves lap at the ladder, mist drifts across the harbour. The swimmer stays still, breathing. The camera is locked off. A seamless loop."

Optional extras worth offering: a 1:1 loop as a social tile or gallery thumbnail, and a 9:16 loop of one element (steam, a lamp flicker) as a story background.

## 5. Export

```bash
ffmpeg -i in.mp4 -an -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart -vf "scale=1920:-2" hero.mp4
```

`scale=1920:-2` for 16:9 and 21:9, `1080:-2` for 9:16, `1200:-2` for 3:4. Aim for under 8 MB. No audio track (the page plays muted). If a seam still shows, crossfade the last half second into the first:

```bash
ffmpeg -i in.mp4 -filter_complex "[0]split[a][b];[a]trim=0.5,setpts=PTS-STARTPTS[main];[b]trim=0:0.5,setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=0.5:offset=7[v]" -map "[v]" -an loop.mp4
```

## 6. Code loops

Until footage exists (and as the reduced-data option), give the hero a loop drawn in code so the page never looks static:

- Light streaks: spans that cross the stage with `repeat: -1, repeatRefresh: true` and an `onRepeat` that picks a new height, length and opacity; random `repeatDelay` so they never line up.
- Particles, drifting gradient blobs, marching dashes, a breathing glow (`scale` and `opacity` yoyo with `sine.inOut`).
- Pause them off screen, and pause them for good on `motion:video-live` once the real video plays.

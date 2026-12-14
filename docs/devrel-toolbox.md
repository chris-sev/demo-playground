# DevRel Toolbox: decisions and learnings

The running record of the DevRel Toolbox redesign (December 2026): what was decided, what was tried and rejected, and how to rebuild the hero assets. Read this before changing the home page, the name, or the visual direction.

Product truth (users, purpose, brand rules) lives in [`PRODUCT.md`](../PRODUCT.md). Visual tokens and rules live in [`DESIGN.md`](../DESIGN.md), which is **out of date** for the home page; see "Open items" below.

## Status

- Branch: `devrel-toolbox`. Not merged, not opened as a PR yet.
- Design pass target: 2026-12-11. Launch: **2027-01-15**.
- Done on the branch: the rename, the animated toolbox hero on `/`, and the Playbooks kind with eight playbooks (`content/playbooks/`, conventions in [`PLAYBOOKS.md`](PLAYBOOKS.md)).
- Not built yet: everything under "Planned" below.

## Decisions

| Date | Decision |
|---|---|
| 2026-11-30 | The site is a library of what an Auth0 developer event needs: demos, demo apps, workshops, presentations, agent skills, and event playbooks. Primary users are Auth0 Heroes, solutions engineers and regional teams running an event without DevRel in the room; leadership and partner teams are secondary. |
| 2026-11-30 | **Never use "field" in any name or copy.** At Auth0, "field" means sales. |
| 2026-12-01 | Auth0 purple and orange stay. Everything else (dark background, page structure, Figtree) was open for change. |
| 2026-12-01 | The feeling to aim for: "a pro kit, ready to go": confident, crafted, everything labeled. Pride, not whimsy. Success is both: someone can pick an entry and run it alone, and the site shows leadership what DevRel has built. |
| 2026-12-09 | **Name: DevRel Toolbox** (the site was "Auth0 DevRel Demo Library" / "Auth0 Showcase"; "Event Kit" and "DevRel Kit" were interim names). |
| 2026-12-09 | The home page is **one toolbox, seen once**: its label is the page title, hovering opens the lid, light pours out, and the kit's contents rise. No split hero, no grid of equal cards above the fold. |
| 2026-12-09 | Less purple. The body is a deep plum powder-coat, with Auth0 orange only on hardware (latches, corner caps, handle brackets). |
| 2026-12-10 | **The toolbox must look rendered, not drawn.** It's a generated still animated into a real lid-opening video. Code-drawn versions were rejected (see below). |
| 2026-12-10 | **The lid must actually open.** Hover scrubs the video forward, leaving scrubs it back. A crossfade between a closed and an open picture was rejected because the motion is the point. |
| 2026-12-10 | Next: **four toolboxes on the home page, one per category**, each linking to it: Demos, Workshops, Playbooks, and Speakers & Partners. |
| 2026-12-10 | Next: a separate **"Plan an event in a city"** section. Search a city to get everything for an event there: demos and workshops run there, playbooks, local speakers and panelists, partner companies. |
| 2026-12-10 | **No speaker, panelist, or partner contact details on the public site.** Later, those pages go behind an Auth0 login limited to Okta staff. Until then the site links to the internal source for contacts. |

Earlier decisions from the approved 2026-12-01 proposal, still to build:

- Add **Workshops** as a catalog kind, following the pattern Presentations used in PR #14 (types, content parser, routes, nav, submit card, issue template, `scripts/shoot.mjs`), with one `draft: true` example. Playbooks is done (2026-12-14).
- Add **FGA** and **Agent gateway** topics.
- Demo pages: show screenshots first, and replace the empty 16:9 "video coming soon" box with a one-line note until a walkthrough video exists (0 of 9 demos have one).
- Group the home catalog by kind, so skills don't leave tall empty cards in a mixed grid.
- Remove the card image's scale-on-hover, which DESIGN.md disallows.
- Anna's dog-grooming workshop entries stay demos.

## Coming soon (leave room, don't build)

- Sam Bellen's Agent Gateway demo (due 2026-12-14)
- Michael Liendo's Poppy demo and his post-re:Invent lab workshop
- Daizen Ikehara's FGA demo
- Jessica Quick's event playbooks: the first eight are in `content/playbooks/` as of 2026-12-14; her versions replace or extend them

## Rejected approaches, and why

| Tried | Verdict |
|---|---|
| A CSS 3D toolbox (`transform-style: preserve-3d` faces, clip-path beams) | "Looks like you just painted some rectangles." |
| A Three.js / react-three-fiber toolbox from primitives (rounded boxes, cylinders, flat colors, shader light cones) | "Looks like a child made it... so 1990s video game." Primitives with no textures or wear can't reach product-render quality. |
| Two generated stills (closed, open) crossfaded on hover behind a burst of light | "Why does it fade out and in? That defeats the animation of the open." The two stills also didn't match. |
| `@react-three/postprocessing` bloom | Turned the whole frame black with `three` 0.187. Moot now that Three.js is gone. |

## How the hero works

Files: `components/toolbox.tsx`, `components/toolbox.module.css`, `public/toolbox/closed.jpg`, `public/toolbox/open.mp4`.

- `open.mp4` is a 4-second clip: latches flip, the lid swings up, gold light pours out. `closed.jpg` is its first frame, used as the poster, so the closed state matches the clip exactly.
- On hover (mouse) or tap (touch), a `requestAnimationFrame` loop moves `video.currentTime` toward the end at 1.6× speed, so it opens in about 2.5 s. When the pointer leaves, the loop moves it back to 0 at 2.6× speed. The video never calls `play()`, so the lid follows the pointer in both directions.
- Past 60% of the clip, `data-open="true"` goes on the stage and the five labels (Demos, Workshops, Playbooks, Talks, Skills) spring up. They're decorative; the catalog below is the real navigation.
- `prefers-reduced-motion` jumps straight to the start or end frame.
- The H1 "Auth0 DevRel Toolbox" is screen-reader text; the visible title is the label painted on the box.
- The frame's edges are feathered into the page with a radial `mask-image`.

Known flaws in the current clip: the camera zooms in slightly as the lid opens, so the lid's top edge is cropped at the end, and the gold glow runs close to the frame edges. A Veo "Standard" run (rather than "Fast") would probably hold the camera steadier.

## Rebuilding the hero assets

1. **Still.** Figma `generate_image`, model `gpt-image-2.5-sunburst`, requested 2048×1365 (returned 1536×1024). The prompt:

   > Premium stylized 3D product render of a closed metal toolbox, the hero image for a developer website. Feature-film animation studio quality: slightly exaggerated, chunky, friendly proportions (rounded edges, oversized hardware) but fully realistic materials and lighting. Body: deep plum / aubergine powder-coated steel (dark muted purple, almost black-purple, NOT bright purple), satin finish with subtle micro-scratches, softly worn edges, gentle clearcoat reflections. Hardware: glossy Auth0 orange (#FF6217) enamel latches, corner caps and handle brackets, brushed chrome hinge pins and rivets. A thick black rubberized carry handle on top. On the front, a slightly crooked cream paper label held by a strip of yellow masking tape, hand-lettered in bold clean black sans-serif: "DevRel Toolbox", with a small purple "Auth0" above it. A thin thread of warm golden light leaks from the seam under the lid, hinting something glowing inside. Camera: three-quarter view from the front-left, slightly above, box centered, filling about 55% of the frame width, with generous empty space above the box. Lighting: dramatic studio key light from the upper left, soft violet rim light from behind, soft contact shadow on the floor. Background: flat, seamless, very dark purple-black (#120021) with a faint soft purple glow behind the box, no floor texture, no props, no other text. Ultra-detailed, crisp, cinematic.

   For the four category boxes, keep this prompt and change only the label text.

2. **Clip.** Figma Weave, model "Veo 3.1 Image to Video" (`google-veo3-i2v`), first frame = the still, 4 s, 1080p, 16:9, no audio, prompt enhancement off. "Fast" costs about 90 Weave credits; "Standard" about 240. The prompt:

   > Locked-off static camera, no camera movement at all. The toolbox stays perfectly still on the floor. Both orange latches flip open, then the lid swings smoothly upward and backward on its rear hinges until it is fully open, ending about 110 degrees open and resting. As the lid lifts, brilliant warm golden-white light pours out of the box: volumetric god-rays fanning upward, tiny glowing sparkles drifting in the beams, the inside of the lid lit gold. The box, its plum paint, orange hardware and the cream 'DevRel Toolbox' label stay exactly the same. Premium stylized 3D animation, realistic materials, smooth satisfying motion. Dark purple-black background unchanged.

   Negative prompt: `camera movement, zoom, pan, rotation of the box, morphing, changing label text, extra objects, people, hands, text overlays, flicker`.

3. **Encode for scrubbing.** Short keyframe gaps keep seeking smooth; the result is about 2.3 MB.

   ```bash
   ffmpeg -y -i veo.mp4 -an -vf "scale=1280:-2" -c:v libx264 -preset slow -crf 24 -g 4 -bf 0 -pix_fmt yuv420p -movflags +faststart public/toolbox/open.mp4
   ffmpeg -y -i veo.mp4 -vf "scale=1600:-2" -frames:v 1 -q:v 3 public/toolbox/closed.jpg
   ```

## Working on this repo

- pnpm isn't on PATH on the maintainer's machine; run it through corepack: `corepack pnpm dev --port 3100`.
- `next dev` rewrites the block in `AGENTS.md`; see the note inside it.
- Next 16: `next/dynamic` with `ssr: false` only works inside a Client Component.
- Pull requests go to `mtliendo/demo-playground`. Never push to `main` or merge; show the PR text to Chris before creating it.

## Open items

- **DESIGN.md is out of date.** Its motion rules ("nothing over 320 ms", "only animate transform/opacity") and "one accent per view" don't describe the toolbox hero, and its header and demo-page order predate the rename. Rewrite it from the built site, and get Chris's approval first.
- Four category toolboxes: four stills plus four clips (about 360 Weave credits on Fast).
- "Plan an event in a city" section and data model.
- Workshops kind, topics, demo-page and catalog fixes listed above.
- Pull request to `mtliendo/demo-playground`.

# Aster Guild mobile concept

Open [the standalone Guild preview](../preview/mobile/index.html) in a browser. It contains a semi-2D floor with clickable Familiar desks, a task queue, and a sample patch review. This mockup uses demo data, makes no network requests, and does not need Aster, a desktop runner, or installation.

Download the HTML or open it from a local checkout. You can switch tabs, tap Vesper or Cinder, and try requesting changes or approving the sample delivery. None of these actions runs an agent or changes files.

The branch also retains the experimental, opt-in desktop bridge. It is not required by this visual preview and is disabled unless explicitly enabled. A live standalone mobile client is separate from this demo. All Guild development belongs in this repository.

## Anime Familiar roster

Guild now displays the existing 2D anime artwork from the Aster release reference at `6c5b3b7f`. Vesper, Cinder, Orison, Mirren, Lyra, and Argus each keep their Light, Moderate, and Full portraits, with open and blink poses. The display atlas is packaged locally; the mobile preview embeds it and does not load Aster or fetch artwork over the network. The earlier pixel collection remains an alternate, not the default.

Build the anime atlas with `tools/pack-guild-anime.py` using that source artwork. Aster’s repository was read only. The 2D swap does not change CLI settings, task routing, permissions, or the inherited desktop 3D models. The standalone browser preview has sample data only, and Argus still does not offer text handoffs.

## Characters moving in the room

The runtime 3D floor now uses transparent, articulated 2D character art for the six named Familiars. Each actor stays on the existing Guild route and is still clickable through its original agent ID. Walking plays a stride; active desk work animates the hands with character-specific props; a blocked or waiting state stops work motion; completed work shows a small reaction. Custom agents retain their existing models. This is a renderer change, not a task runner change. Reduced motion disables the decorative limb loops but keeps route navigation.

In the offline phone preview, **Replay task** shows a simulated arrival and work cycle. A sample handoff can switch the character at the active desk. The browser demo and desktop room share `src/shared/guildMotion.mjs`; run `node tools/embed-guild-motion.mjs` after changing it.

### Walk and work in the original anime forms

Room actors now composite the real local anime portrait poses into their moving figures. Each Familiar has a separate silhouette and outfit extension: Vesper's floral kimono, Cinder's forge apron, Orison's gold and blue robes, Mirren's patterned robes, Lyra's phoenix dress, and Argus's armor. All six use their actual human artwork in Full form. No detached portrait badges are used in the room.

In the desktop floor, right-click a Familiar and select **Familiar form** to choose Automatic, Light, Moderate, or Full (human). This cosmetic control lasts for the desktop session and does not alter the task, model, or provider. Automatic reflects the active agent's visual work state. In the standalone sample room, tap a Familiar, choose the form, then tap **Show this form in the room**. This remains a simulation; no real task or camera is started.

### Full-body directional game sprites

The floor now uses coherent full-body anime illustrations rather than compositing a face onto a different body. For each of the six Familiars, all three forms have an authored front, right-facing three-quarter, right profile, rear three-quarter and back view. Opposite profiles and diagonals are reflected from the corresponding painted view, covering eight rendered directions. Each row preserves the form's face, costume, and full silhouette. The original portraits remain available in desktop cards; the mobile roster and room use the new full-body sprites.

Turnaround frames are aligned to a shared foot pivot. The 3D floor chooses facing from its existing movement heading relative to the camera. Walking alternates lower-body stride poses; desk states lean and animate the work prop; waits and completions show their own cues. This does not change routing, models, or actual work. It is a directional 2D sprite rig, not a fully skeletal 3D character. Reduced-motion mode still picks the correct illustration without decorative stride or work loops.

In the offline demo, tap a Familiar and a form. Rotate the figure with the arrows, or tap **Show angles side by side** to compare all eight. **Show this form in the room** applies it to the sample actor. **Replay task** reproduces the walk to the desk. No real agent or camera is used.

To rebuild the art package, pass the six source PNG sheets to `tools/pack-guild-turnarounds.py`, then run `node tools/embed-guild-motion.mjs`. This embeds the compressed atlas so the preview needs no network connection.

### Receiving, Model Tier and Stations

The first view is Vesper's receiving desk. Add a mission, answer what a finished result looks like and what must be left unchanged, then enter the room with the draft. The desk offers a suggested specialist but nothing is delegated until approval. In the desktop app, approval sends to the actual Guild manager inbox; without her desktop session, the draft is retained. Argus is not a text handoff destination.

Vesper is a nine-tailed gumiho. Scarlet is her default; when you explicitly mark her current model ID as higher-tier in the desktop receiving desk, Automatic uses her white fox and scarlet outfit. This does not select, purchase, or upgrade any model. Full (human) is available separately. The offline demo's tier selector only changes appearance. The tail fan always draws nine distinct tails, including for seated sprites.

The six seated character sheets supply the same five authored views (reflected to eight facing directions) as the standing sheets. A seated agent uses the seated illustration; standing and walking retain standing sprites. Actual workstations have role-specific equipment instead of painting a floating prop into the actor. Open a desk in the demo for the tool and its purpose. In the desktop room, a layout's assigned Familiar desks get tabletop equipment without changing saved position or assignment. The demo follows [Together](https://togetherbuildalife.com/) as a simplicity reference: a single small visible room, tap a piece of furniture to understand its purpose, and reveal the work controls as needed. No game assets or code were copied.

Rebuild the standalone phone file with `node tools/embed-guild-motion.mjs /path/to/preview.html`. A repository checkout loads its local atlases directly. The standalone HTML embeds both atlases and runs without network access. No demo task or camera is live.

### Rendered workroom and tail movement

The phone concept now includes an original, locally bundled Three.js room with a fixed orthographic camera, lit woodwork, chairs fitted to their tables, tabletop tools, and depth-tested character sprites. The receiving seat has a ledger. The shared workstation changes its real scene objects between the coding screen and keyboard, writing and study materials, and Argus’s camera. Tapping the furniture reuses the existing station detail. A lightweight illustration is still available if WebGL cannot start. In the desktop editor, Guild props use the same model transform as the physical desk mesh, including its rotation and raised tabletop, instead of a guessed world position.

Vesper's nine tails are gathered visually into one at rest, while seated, and while walking. An upright stance eases them into a compact moving fan and folds them back down when she sits. In the demo, tap Vesper’s ledger and use **Stand up** or **Sit down**. Reduced motion removes the flourish and switches smoothly authored poses without animation.

After editing the 3D room source, run `node tools/build-guild-room.mjs`, then `node tools/embed-guild-motion.mjs /path/to/preview.html` for the self-contained preview. This does not build an APK or publish a site.

### Walk, turn, then sit

The demo approaches from the clear side of the workstation, stops, turns to face the desk, and settles onto a fixed chair. The gait advances with distance travelled instead of looping while paused. Seated character artwork is fitted using the pelvis-to-sole span: the pelvis is positioned at the cushion and the feet on the floor. The seat does not slide to follow the character. Vesper's seated sprites have a clean transparent cutout, without the previous background or other rows' fragments.

The desktop desk lookup now uses the rotated desk pose and a nearby physical chair cushion when present. The sprite uses its actual movement distance and remains upright while turning toward the chair. Existing job assignment, permissions and provider calls are unchanged.

### The full Guild workroom

The WebGL room has six distinct desks with six fixed chair pivots. Tap a name in the room or a workstation below it, then use **Watch walk and work** to replay that Familiar’s route, turn, and seated contact. Argus uses **Watch lookout demo**, and is still not offered a text mission. A fallback browser can use the same station controls without WebGL. For the implementation and release checkpoints see [the roadmap](ASTER-GUILD-ROADMAP.md).

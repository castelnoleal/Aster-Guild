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

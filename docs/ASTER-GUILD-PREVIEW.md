# Aster Guild mobile concept

Open [the standalone Guild preview](../preview/mobile/index.html) in a browser. It contains a semi-2D floor with clickable Familiar desks, a task queue, and a sample patch review. This mockup uses demo data, makes no network requests, and does not need Aster, a desktop runner, or installation.

Download the HTML or open it from a local checkout. You can switch tabs, tap Vesper or Cinder, and try requesting changes or approving the sample delivery. None of these actions runs an agent or changes files.

The branch also retains the experimental, opt-in desktop bridge. It is not required by this visual preview and is disabled unless explicitly enabled. A live standalone mobile client is separate from this demo. All Guild development belongs in this repository.

## Pixel Familiar roster

The six original pixel portraits follow the release roster (Vesper, Cinder, Orison, Mirren, Lyra, Argus), checked against Aster release source at `6c5b3b7f`. Light, Moderate, and Full each have an open and blink frame. The generator is `tools/draw-guild-familiars.py`; the runtime atlas is `src/renderer/src/assets/guild/familiars.png`. The browser demo embeds the same atlas so it stays self-contained.

Guild's Electron cards, details, and terminal headings display the portraits for matching agent names. The actual manager uses Vesper art; named custom agents keep the existing cast. Visual form follows live idle, work, or thinking state; offline avatars stop moving, and reduced-motion settings disable the blink. Portraits do not change CLI settings, provider tools, permissions, or task routing. The mobile HTML lets you try all forms and a consent-gated demonstration of a text handoff. Argus is camera-only in the Aster reference and gets no text handoff in the demo. No camera permission or real session is used. The inherited 3D models remain unchanged.

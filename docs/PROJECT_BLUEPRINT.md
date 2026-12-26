# DEADCLICK — Project Blueprint

> Development branch: `development/threejs-foundation`
> Status: architecture and gameplay specification. The existing playable prototype on `main` is preserved.

## Vision

DEADCLICK is a first-person sci-fi action shooter for desktop and mobile browsers. Its identity combines geometric destruction, tactical enemy encounters, large 3D boss creatures, a story-driven campaign, and a replayable Boss Rush mode.

## Target platforms

- Desktop browsers: keyboard + mouse.
- Android/iOS browsers: touch-first HUD with simultaneous multi-touch.
- Offline distribution: downloadable ZIP with all runtime libraries and assets bundled locally. No CDN dependency in the offline build.

## Core technical direction

- Three.js for the 3D world, camera, enemies, weapons, environments, and bosses.
- ES modules with a clear separation between engine, gameplay systems, UI, input, content, and persistence.
- Central `CONFIG` values for movement, sensitivity, damage, spawn rates, quality, and balancing.
- A device/input capability layer. Do not rely only on user-agent detection; support touch and mouse/keyboard where available.
- Quality presets and adaptive resolution for lower-end phones and PCs.

## Input architecture

### Desktop

- WASD: move.
- Mouse: look / aim.
- Left mouse: fire.
- Right mouse: aim down sights.
- Mouse wheel: cycle weapons.
- R: reload.
- Space: jump.
- Shift: sprint.
- Escape: pause.
- Configurable key bindings and mouse sensitivity.

### Mobile

Use independent pointer/touch identifiers and pointer capture so simultaneous actions never conflict.

- Left movement zone: virtual joystick.
- Look zone: drag to rotate camera horizontally and vertically.
- Fire control: independent hold/tap button, with weapon-specific firing behavior.
- Independent ADS, reload, weapon switch, jump, sprint, crouch, and ability controls.
- The movement joystick must never rotate the camera.
- The look zone must never move the character.
- The fire button must not steal look-zone gestures.

### HUD editor

Every HUD element is configurable on mobile and desktop:

- Drag to reposition.
- Resize with sensible minimum/maximum bounds.
- Adjust opacity.
- Show/hide optional controls.
- Restore defaults.
- Save layouts automatically.
- Support multiple named profiles.

Ship three mobile presets:
1. **Classic** — familiar mobile-FPS arrangement, inspired by the supplied reference.
2. **Competitive** — supports multi-finger / claw play with separated actions.
3. **Custom** — freely arrange supported controls within safe screen bounds.

The fire button can be repositioned throughout the allowed front-facing gameplay area, including the right-side combat region. Provide an optional secondary fire button. Do not cover the movement joystick or system navigation areas.

## Game modes

- **Campaign:** connected missions, story scenes, NPC encounters, boss introductions, and progression.
- **Boss Rush:** sequential boss battles, replayable encounters, escalating challenge, and rewards.
- **Endless Destruction:** survive increasingly difficult enemy waves.
- **Precision:** accuracy-focused challenge.
- **Time Attack:** score as much as possible before time expires.
- **Combo:** maintain a hit streak and manage risk.

## Campaign and narrative

- Introduce the setting, threat, and player objective before the first major encounter.
- Use short in-engine scenes, environmental storytelling, dialogue, and mission briefings.
- Give each mission a clear objective, enemy composition, arena identity, and completion reward.
- Keep story scenes skippable and replayable.

## NPC and enemy design

Build enemy archetypes with readable silhouettes and distinct behaviors, such as:
- Grunt: basic pressure and close-range attack.
- Shooter: ranged attacks and cover use.
- Charger: telegraphed rush.
- Heavy: slow, durable frontline enemy.
- Support: shields or buffs nearby units.
- Elite: combines mechanics and changes tactics.

Enemies should telegraph dangerous attacks, react to hits, use navigation/steering, and scale difficulty fairly. Avoid unavoidable damage.

## Boss design

Bosses are actual 3D creatures or machines, not just flat geometric targets.

Each boss needs:
- A unique silhouette, model, materials, animation, and sound identity.
- A narrative introduction before combat.
- A health display and clear attack telegraphs.
- Multiple phases with behavior changes.
- Distinct attacks, recovery windows, and counterplay.
- Victory sequence, rewards, and replay support.

The first planned encounter is **NEXUS — The Prismatic Entity**. Its current prototype implementation is a starting point, not the final 3D boss design.

## Weapons and combat feel

- Distinct weapon classes: pulse rifle, scatter weapon, precision/rail weapon, and future unlocks.
- Per-weapon fire cadence, damage, spread, recoil, reload, ammo, and ADS behavior.
- Clear hit feedback, impact effects, readable damage feedback, and balanced enemy reactions.
- Keep effects performant on mobile; pool frequently reused projectiles and particles.

## Audio and visual feedback

- Original or properly licensed music and sound effects.
- Separate volume controls for master, music, effects, and interface.
- Dynamic boss and combat music layers.
- Impact feedback, weapon identity, spatial cues, and restrained camera shake.
- Accessibility options for reduced shake and flashes.

## Saving and progression

- Save settings, HUD profiles, campaign progress, unlocks, and local records.
- Use browser storage with versioned save data and safe defaults.
- Handle unavailable or cleared storage gracefully.
- Online leaderboards are a later optional service, not a requirement for offline play.

## Performance and offline requirements

- Bundle Three.js and required dependencies locally for the offline ZIP.
- No runtime CDN imports in offline mode.
- Lazy-load mission assets where practical; preload the next encounter.
- Pool projectiles, particles, and repeated objects.
- Provide Low / Medium / High quality presets and adaptive resolution.
- Test on touch devices with limited memory and thermal headroom.
- Include a simple local server launcher in the ZIP if ES-module restrictions prevent reliable opening via `file://`. Document the exact launch method; do not promise that every browser can run a multi-file module project by double-clicking HTML.

## Proposed source layout

```text
DEADCLICK/
├── index.html
├── README.md
├── docs/
│   ├── PROJECT_BLUEPRINT.md
│   └── ROADMAP.md
├── src/
│   ├── core/
│   ├── engine/
│   ├── input/
│   ├── hud/
│   ├── gameplay/
│   ├── weapons/
│   ├── enemies/
│   ├── bosses/
│   ├── campaign/
│   ├── maps/
│   ├── audio/
│   ├── save/
│   └── ui/
├── assets/
│   ├── models/
│   ├── textures/
│   ├── audio/
│   └── fonts/
└── vendor/
    └── three/
```

## Development principles

1. Preserve a working build at every milestone.
2. Develop on feature branches; merge into `main` only after testing.
3. Do not replace the existing prototype until the new 3D build reaches feature parity.
4. Keep gameplay systems modular and testable.
5. Prioritize controls, camera feel, and a playable vertical slice before expanding content.
6. Clearly label placeholder art and unfinished systems.

## Acceptance criteria for the first playable 3D slice

- A 3D arena loads without a network connection.
- Desktop movement, mouse look, firing, ADS, and weapon switching work.
- Mobile joystick, look drag, and fire work simultaneously without cross-interference.
- The HUD editor can move, resize, and save controls.
- One enemy archetype can navigate/attack and be defeated.
- One 3D boss has an intro, at least two phases, telegraphed attacks, and a victory state.
- Settings and progress survive a page reload.
- Low quality mode remains usable on modest hardware.

# DEADCLICK — Development Roadmap

This roadmap turns the project blueprint into testable milestones. Keep `main` playable and merge only tested milestones.

## Phase 0 — Repository and prototype preservation
- [x] Preserve the existing browser prototype on `main`.
- [x] Create the `development/threejs-foundation` branch.
- [x] Record the target design and technical requirements.
- [ ] Capture a baseline of current prototype behavior and known bugs.

## Phase 1 — 3D foundation
- [ ] Add local Three.js runtime under `vendor/three/`.
- [ ] Create the application entry point and scene lifecycle.
- [ ] Add renderer, camera, resize handling, and quality settings.
- [ ] Build a small graybox arena with lighting and collision boundaries.
- [ ] Verify offline startup using the documented local launch method.

**Exit criteria:** a stable 3D arena runs on desktop and mobile without external network requests.

## Phase 2 — Input and camera
- [ ] Implement desktop keyboard/mouse input.
- [ ] Implement mobile pointer-ID-based multitouch input.
- [ ] Separate movement joystick, look zone, and fire control.
- [ ] Add sensitivity, inversion, and control settings.
- [ ] Test simultaneous movement + look + fire.

**Exit criteria:** no input-zone cross-talk; controls remain responsive through orientation and resize changes.

## Phase 3 — HUD and editor
- [ ] Implement Classic, Competitive, and Custom presets.
- [ ] Add drag, resize, opacity, visibility, and reset.
- [ ] Add safe-area-aware placement boundaries.
- [ ] Save profiles automatically and restore them after reload.
- [ ] Add a control-test area before gameplay.

**Exit criteria:** all supported HUD controls can be customized and persisted on mobile and desktop.

## Phase 4 — Core combat
- [ ] Implement player movement, health, damage, and camera feedback.
- [ ] Implement weapon framework and first three weapon classes.
- [ ] Add projectiles, hit detection, reload, recoil, and impact feedback.
- [ ] Add object pooling and mobile performance limits.

**Exit criteria:** a complete combat loop is playable in the test arena.

## Phase 5 — Enemy AI
- [ ] Implement enemy state machine and navigation/steering.
- [ ] Add Grunt, Shooter, Charger, Heavy, and Support archetypes.
- [ ] Add attack telegraphs, hit reactions, and difficulty tuning.

**Exit criteria:** a small encounter can be completed with varied enemy behaviors.

## Phase 6 — First 3D boss
- [ ] Create NEXUS 3D visual prototype.
- [ ] Add intro sequence and boss health UI.
- [ ] Implement at least two distinct phases.
- [ ] Add readable telegraphs, attacks, recovery windows, and victory sequence.

**Exit criteria:** NEXUS is a complete, replayable boss encounter.

## Phase 7 — Campaign and Boss Rush
- [ ] Create mission data format and mission flow.
- [ ] Add story briefings, dialogue, and skippable introductions.
- [ ] Build additional arenas and boss encounters.
- [ ] Add Boss Rush progression, rewards, and difficulty scaling.

**Exit criteria:** campaign mission chain and Boss Rush are playable from start to finish.

## Phase 8 — Polish and release
- [ ] Add original/licensed music and sound effects.
- [ ] Add accessibility options and graphics presets.
- [ ] Add save versioning and recovery behavior.
- [ ] Test Android touch devices and desktop browsers.
- [ ] Package an offline ZIP with local dependencies and clear launch instructions.
- [ ] Publish a tested release build.

## Rules for every milestone
- Test on desktop and touch before merging.
- Do not claim offline support until network requests are verified absent.
- Do not replace working features with placeholders.
- Keep performance and readability in mind for low-end devices.

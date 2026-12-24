# DEADCLICK

Fast-paced geometric shooting game. Point, click, destroy.

**Play live:** open `index.html` in any modern browser (or use GitHub Pages).

## Modes

| Mode | Description |
|------|-------------|
| **Endless Destruction** | 3 lives, rising difficulty, wave system |
| **Precision** | 30 bullets. Center hits score way more |
| **Time Attack** | 60 seconds |
| **Combo** | 45 seconds — don't miss |

## Controls

- **Mouse** — aim
- **Left click / hold** — shoot (auto-fire in Endless & Time)
- **P / Pause button** — pause
- Touch devices supported (tap to shoot)

## What's improved in this version

- Centralized `CONFIG` object (no more magic numbers everywhere)
- Expanded trajectory system (spiral, figure-8, zigzag, pulse...)
- Hitstop + stronger screen shake on kills
- Wave-based spawning in Endless mode
- Animated crosshair + perfect-hit feedback
- Better particle & audio feedback
- Cleaner code sections and comments
- Quality toggle + dynamic resolution scaling

## Structure

```
DEADCLICK/
├── index.html          # Full game (single file)
├── README.md
└── (future) src/       # If we split into modules later
```

## Local development

Just open `index.html`. No build step required.

## License

MIT — do whatever you want.

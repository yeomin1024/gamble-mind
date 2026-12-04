# Art direction

## Target

An original, oppressive prison-gambling horror room rendered as an early-2000s low-poly 3D game: chunky silhouettes, deliberate texture pixelation, severe amber key light, dirty green felt, oxidized steel, and sparse CRT phosphor.

## Palette

| Role | Approximate color | Use |
|---|---:|---|
| Warm key | `#FFB347` | Caged lamp and skin readability |
| Felt | `#1F583A` | Table focal plane |
| Rust | `#7A3A1E` | Steel wear and edge breakup |
| CRT green | `#5CFF7A` | Counts and neutral interaction |
| Player cyan | `#00E5FF` | Player submission identity |
| Opponent red | `#FF3333` | Opponent identity and danger |
| Unchecked grey | `#8A8A8A` | Inspection not performed |

## Shape language

- Environment: thick welded plates, exposed rivets, rectangular bars, heavy cable loops.
- Table: broad rounded rectangle; white inlay lines are functional, not decorative.
- Opponent: tall, narrow, angular, long forearms and fingers; chair and shoulders form a single threatening silhouette.
- UI: thick CRT bezels, large icons, no face portraits, no paragraph text in play.

## Rendering

- Godot 4 Forward+ desktop target.
- Main key light: warm caged lamp around 2700 K.
- CRTs provide low green/red emissive fill, not primary illumination.
- Use decals and vertex-color masks for grime; do not bake unique 4K textures for every wall.
- Keep player hands, choice cards, slots, and status badges readable at all times.
- Keep flicker/pulse below 3 Hz and expose a reduced-flicker option.

See `assets/reference/style/material-lighting-bible.png` for visual material targets. Numeric values in `docs/04_PROPS_AND_MATERIALS.md` take precedence over image text.


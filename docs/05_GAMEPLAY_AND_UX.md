# Gameplay and UX specification

## Core round

1. Reset submitted slots and update remaining stock.
2. Allow inspection according to the configured action limit.
3. Player selects one of the three physical cards.
4. Opponent selects from legal remaining stock.
5. Both cards snap to the center submission slots face-down or icon-hidden.
6. Reveal simultaneously.
7. Apply rock-paper-scissors outcome and life loss.
8. Consume stock according to config and begin the next round.

## Information hierarchy

### Far-left opponent CRT

- ECG waveform.
- Exactly five life cells at match start.
- No portrait or face.

### Far-right opponent CRT

- Fist, open palm, V-hand icons.
- Remaining count next to each.
- No portrait or face.

### Player side

- No electronic dashboard.
- Exactly three physical choice cards.
- Player life can be represented diegetically through chair/bracelet feedback until a dedicated design is approved; do not invent a new large screen.

### Inspection

Each inspectable world object displays one attached badge:

| Status | Shape | Color | Meaning |
|---|---|---|---|
| `UNCHECKED` | magnifier + dash | grey | Not inspected |
| `CLEAR` | magnifier + check | green | Inspected, nothing found |
| `CHEAT_FOUND` | crosshair + exclamation | red | Hidden cheat discovered |

Never use color alone. The icon shape must remain visible in greyscale.

## Interaction

- Default: mouse aim + left click or `E` interact.
- Hover: subtle white outline and 0.05-0.10 m lift preview for cards.
- Valid drop slot: white line brightens and emits a short click.
- Invalid action: no camera shake; use a dull mechanical reject sound and a short red blink.
- All critical interactions require one confirm step or a 250 ms press threshold to prevent accidental choices.

## Outcome presentation

The current design uses physical card reveal in the center submission slots. There is no center result monitor. Use card motion, opponent reaction, sound, chair feedback, and life-cell change to communicate the result.


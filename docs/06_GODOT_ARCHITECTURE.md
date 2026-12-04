# Godot architecture

## Suggested scene tree

```text
Main (Node3D)
├── GameSession (Node)
│   ├── MatchState
│   ├── RoundState
│   └── OpponentAI
├── PrisonRoom (Node3D)
├── GamblingTable (Node3D)
│   ├── Anchors (Node3D)
│   ├── ChoiceCards (Node3D)
│   ├── ItemSlots (Node3D)
│   ├── OpponentVitalsCRT (Node3D)
│   └── OpponentCountsCRT (Node3D)
├── PlayerRig (Node3D)
│   ├── Camera3D
│   ├── InteractionRayCast3D
│   └── Hands
├── OpponentRig (Node3D)
├── Lighting (Node3D)
├── Audio (Node)
└── Debug (CanvasLayer)
```

## Data classes

- `GameRules`: loads and validates `data/gameplay_rules.json`.
- `ParticipantState`: lives, stock by choice, submitted choice, cheat location.
- `InspectableItem`: item ID, owner, status, cheat capability, badge.
- `RoundController`: owns phase transitions; emits signals only after legal checks.
- `TableInteraction`: raycast hover, selection, snap anchors, cancel/confirm.

## Signals

```text
phase_changed(previous, current)
choice_hovered(choice)
choice_locked(participant, choice)
item_inspected(owner, item_id, result)
choices_revealed(player_choice, opponent_choice)
life_changed(participant, old_value, new_value)
stock_changed(participant, choice, remaining)
match_finished(winner)
```

## State ownership

The state machine is authoritative. Visuals listen to signals and never decide outcomes. Opponent AI receives a read-only snapshot and returns a legal action. Use a seeded RNG for reproducible tests.

## World-space CRTs

Recommended implementation: `SubViewport` + `ViewportTexture` on a CRT glass mesh. Render at 512x256, nearest filtering, scanline shader, and emissive output. The two CRTs are independent scenes but share a theme resource.


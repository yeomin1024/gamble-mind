# Character, rig, and animation specification

## Opponent model

Reference: `assets/reference/blueprints/opponent-turnaround.png`.

- Height: 1.92 m before seated pose.
- Target: 35k-55k triangles for the hero opponent; LOD1 60%, LOD2 30%.
- Separate meshes: body/clothes, eyeballs, teeth, hair cards, collar, left bracelet, right bracelet.
- Use deformation loops around eyes, mouth, cheeks, jaw, shoulders, elbows, wrists, and fingers.
- Teeth must not be fused to lips. Hair is sparse cards, not a solid helmet.
- Collar and bracelets remain rigid and expose red emissive indicators.

## Rig

Humanoid base plus:

- three spine joints and neck/head;
- jaw and eye aim bones;
- full five-finger articulation;
- optional 8-12 facial blend shapes or face bones;
- attachment sockets for collar, both bracelets, chair straps, glass, lighter, and choice card;
- seated root/pelvis offset that preserves table hand contact.

## Required animation clips

| Clip | Loop | Notes |
|---|---|---|
| `idle_seated` | yes | Breathing, finger tension, eye tracking |
| `idle_twitch` | no | Rare 1-2 second interruption |
| `inspect_item` | no | Lean and eye movement; no item teleport |
| `choose_rock/paper/scissors` | no | Move a card to `Submit_Opponent` |
| `choice_locked` | yes | Hands withdraw and wait |
| `reveal_win` | no | Controlled grin/forward lean |
| `reveal_loss` | no | Shock reaction and restraint pull |
| `cheat_found` | no | Sudden focus on discovered object |
| `electric_hit` | no | Non-gory, short, avoid flashing over 3 Hz |
| `defeat` | no | Ends restrained in chair |

Use IK targets for both hands and LookAt modifiers for eyes/head. Gameplay must not depend on animation completion events alone; use state-machine timeouts as a fallback.


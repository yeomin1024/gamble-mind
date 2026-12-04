# Godot implementation notes

## Import pipeline

- Author source models in Blender using meters and apply transforms before export.
- Export glTF 2.0/GLB with `+Y` up and verify forward orientation in Godot.
- Keep collision, anchors, and sockets named exactly as documented.
- Prefer separate GLBs for room modules, table, chair, CRT, character, and handheld props.
- Generate LODs before import or use importer meshes with explicit distance thresholds.

## Performance target

- Desktop 1080p, 60 fps on a mid-range GPU.
- Keep the visible room under roughly 500k triangles before character LOD.
- One primary shadowed hero light; bake or fake secondary environment lighting.
- Limit transparent layers. Use alpha-scissor hair cards and decals.
- Reuse material instances; keep CRT SubViewports paused when values do not change.

## Camera

- Seated eye height around 1.45 m.
- 60-70 degree horizontal FOV; validate that both far CRTs and all 12 side slots fit.
- Very small breathing motion, disabled under reduced-motion settings.
- Interaction should raycast from center reticle, not raw screen position in controller mode.

## Audio events

At minimum: lamp buzz, CRT hum, distant prison ambience, card pickup, card snap, inspect clear, inspect found, choice lock, reveal, win/loss sting, heartbeat escalation, chair discharge. Keep the heartbeat synced to the displayed ECG only as presentation; gameplay timing must not rely on audio.

## Persistence

Save only settings and run seed for the vertical slice. Match state can remain ephemeral unless product requirements change.


// VERSION: v0.5.0 — 2026-12-05 — 합선기 (short_circuiter) table item, built in code for the web viewer
// User (2026-12-05): "합선기 아이템 추가하고". data/layout.json puts it in each side's spare left-group slot
// (`*_left_r2c3`, next to the other electrical items: detector, polygraph, signal blocker). The repo GLBs do not
// contain it yet (tools/build_models.py has no `short_circuiter` branch — Blender is not available in this
// environment, so the Godot/GLB side is still to do), so for any slot whose prop has no GLB meshes the viewer
// builds it here with part names in the GLB style (`<slot>_short_circuiter_<part>`).
//
// Look: a hand-built hot-wiring box — blackened-steel case, stamped top plate (lightning mark, two scorched
// sockets), two copper terminal posts, a red flip guard over the arming toggle, and a red + a black jumper lead
// coiled out onto the felt ending in copper alligator clips. Size from data/table_items.json.
// Research/educational build — no gameplay effect is implemented.
import * as THREE from 'three';

// image key (materials.js IMAGE_FILES) → part; until ChatGPT delivers an image the part falls back to an existing
// GLB image (TEXTURE log: pending_chatgpt; audit: STAND_IN). Panel image layout (top = back edge of the box):
// sockets at 20 % / 80 % width, 83 % height; toggle plate at 50 % width, 28 % height.
export const SHORT_CIRCUITER_IMAGES = {
  panel: 'prop_short_circuit_panel', copper: 'prop_copper_terminal', redWire: 'prop_jumper_insulation_red',
};

export function buildShortCircuiter(slot, dims, mats) {
  const [W, H, D] = dims;                    // overall footprint incl. leads: 0.20 × 0.07 × 0.26
  const id = `${slot.id}_short_circuiter`;
  const g = new THREE.Group(); g.name = id;
  g.position.set(slot.position[0], 0.853, slot.position[2]);
  const add = (name, geo, mat, pos, rot) => {
    const m = new THREE.Mesh(geo, mat); m.name = `${id}_${name}`;
    m.position.set(...pos); if (rot) m.rotation.set(...rot);
    m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  const cw = 0.15, ch = 0.05, cd = 0.11, cz = -0.05;            // case, set back so the leads lie in front
  add('case', new THREE.BoxGeometry(cw, ch, cd), mats.case, [0, ch / 2, cz]);
  const plate = add('panel', new THREE.PlaneGeometry(cw - 0.012, cd - 0.012), mats.panel, [0, ch + 0.0008, cz], [-Math.PI / 2, 0, 0]);
  plate.castShadow = false;
  // terminal posts + nuts (front edge of the plate)
  for (const x of [-0.042, 0.042]) {
    add('terminal', new THREE.CylinderGeometry(0.0075, 0.0085, 0.02, 16), mats.copper, [x, ch + 0.01, cz + 0.032]);
    add('terminal_nut', new THREE.CylinderGeometry(0.012, 0.012, 0.005, 6), mats.copper, [x, ch + 0.003, cz + 0.032]);
  }
  // arming toggle under a red flip guard, guard tipped open 55°
  add('toggle', new THREE.CylinderGeometry(0.003, 0.004, 0.022, 10), mats.steel, [0, ch + 0.011, cz - 0.022], [0.35, 0, 0]);
  const guard = new THREE.Group(); guard.position.set(0, ch + 0.002, cz - 0.045); guard.rotation.x = -0.95; g.add(guard);
  const gm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.046), mats.redGuard); gm.name = `${id}_guard`;
  gm.position.set(0, 0.006, 0.023); gm.castShadow = true; guard.add(gm);
  // jumper leads: post → over the case edge → loop on the felt → alligator clip
  const lead = (name, x0, side, mat) => {
    const pts = [[x0, ch + 0.02, cz + 0.032], [x0 + side * 0.01, ch + 0.035, cz + 0.06], [x0 + side * 0.03, 0.012, cz + 0.09],
      [x0 + side * 0.05, 0.005, cz + 0.15], [side * 0.012, 0.005, D / 2 - 0.035], [side * 0.03, 0.006, D / 2 - 0.02]].map(p => new THREE.Vector3(...p));
    add(name, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 48, 0.0042, 8, false), mat, [0, 0, 0]);
    const end = pts[pts.length - 1], dir = end.clone().sub(pts[pts.length - 2]).normalize();
    const clip = new THREE.Group(); clip.position.copy(end); clip.rotation.y = Math.atan2(dir.x, dir.z); g.add(clip);
    for (const [k, tilt] of [[0, 0.12], [1, -0.12]]) {          // two jaws, slightly open
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.004, 0.036), mats.copper); jaw.name = `${id}_clip`;
      jaw.position.set(0, 0.004 + k * 0.006, 0.02); jaw.rotation.x = tilt; jaw.castShadow = true; clip.add(jaw);
    }
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.0075, 0.02, 10).rotateX(Math.PI / 2), mat); boot.name = `${id}_clip_boot`;
    boot.position.set(0, 0.006, 0.002); clip.add(boot);
  };
  lead('lead_red', -0.042, -1, mats.redWire);
  lead('lead_black', 0.042, 1, mats.blackWire);
  return g;
}

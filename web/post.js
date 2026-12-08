// VERSION: v1.21.0 — 2026-12-08 — a 4th outline group 'gold' = STEADY yellow (user "리모컨 … 선택하면 깜박이지 않는 노란색 테두리로"):
//   layer 4, written to the mask's ALPHA channel (custom blending keeps the other groups out of alpha, the mask clears alpha to 0);
//   drawn in the same yellow at full strength, no breath. outline({ …, gold }) · outlined.gold
// v1.19.0 — 2026-12-08 — red can breathe like blue (outline({ …, redPulse: true }) — user "빨간 테두리 깜박이는건 파란 테두리
//   서서히 깜박이는 거랑 동일하게 해 색을 더 잘보이는 빨간색으로"): uK.z = the same 1.6 s breath while redPulse, steady 1 otherwise;
//   red = vivid #ff1a0f (was 1.0,0.16,0.1) with rim ×1.7 and halo ×1.6 of the shared gain so it reads as strongly as the blue
// v1.13.0 — 2026-12-07 — outline brightness (uGain, outlineGain(v) 0–1.5, default 0.6) and a softer breath 0.3 → 1 (user 2026-12-07
//   "까박이는건 너무 밝게하지마(밝기 조정도 넣어봐)"): rim mix C×1.0 (was ×1.25), halo ×0.4 (was 0.55)
// v1.11.0 — 2026-12-07 — outlines in three colours that breathe slowly: blue = can be chosen now, yellow = in use,
//   red = chosen (user 2026-12-07 "하얀선 표시로 하지말고 테두리 파란색(커서 올려놓을 때 효과)으로 서서히 깜박이는 느낌으로 표시해 …
//   사용중도 … 테두리 노란색 …"). outline({ blue, yellow, red }) puts the meshes on layers 7 / 6 / 5; the mask target gets one
//   colour channel per group (R blue · G yellow · B red, additive), the full-screen pass draws each channel's rim + halo in its
//   colour. Blue and yellow breathe 0.15 → 1 on a 1.6 s cycle, red is steady. highlight(list) = the blue group (old API).
// v1.3.0 — 2026-12-06 — hover highlight: blue glowing outline round the meshes under the cursor
// v1.3.0 (user 2026-12-06 "아이템 위에 커서 올리면 해당 아이템 테두리가 파랗게 빛나는 연출"): highlight(meshes) puts them on layer 7;
//   each frame they are drawn flat white into a mask target (same camera, only layer 7), and the full-screen pass adds a blue
//   glow where the mask's neighbourhood is lit but the pixel itself is not (the silhouette's outside rim) plus a faint blue
//   tint inside. Works with the horror filter off too (the pass then runs at strength 0 while something is highlighted).
// v0.7.0 — 2026-12-05 — horror film filter (full-screen grade pass)
// User (2026-12-05): "공포스럽고, 섬뜩한 필터를 씌워봐". The scene is rendered to a half-float target (linear HDR, no
// tone mapping — three only tone-maps when drawing to the screen) and one full-screen pass draws it to the screen:
//   tone map (renderer's ACES + exposure) → partial desaturation → sickly green-grey grade with a dirty amber
//   highlight push → lifted, murky blacks (shapes stay readable, nothing goes pure black) → slight edge colour
//   fringe → oval vignette → moving film grain → slow uneven brightness breathing.
// Off = the plain renderer path (button "공포 필터"). Strength 0–1 scales every effect together.
import * as THREE from 'three';

const FRAG = /* glsl */`
uniform sampler2D tScene, tMask;
uniform float uTime, uStrength, uHl, uGain;   // v1.13.0 uGain = outline brightness
uniform vec3 uK;   // v1.11.0 per-group strength (blue, yellow, red)
uniform float uGold;   // v1.21.0 steady yellow (mask alpha)
uniform vec2 uRes;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  float s = uStrength;
  vec2 c = vUv - 0.5;
  float r2 = dot(c, c);
  vec2 off = c * r2 * 0.018 * s;                       // colour fringe grows toward the edges
  vec3 hdr = vec3(texture2D(tScene, vUv + off).r, texture2D(tScene, vUv).g, texture2D(tScene, vUv - off).b);
  vec3 col = toneMapping(hdr);                          // renderer ACES + toneMappingExposure (brightness option)
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(l), 0.36 * s);                    // drained colour
  vec3 shadowTint = vec3(0.80, 0.95, 0.86), highTint = vec3(1.06, 0.95, 0.78);
  col *= mix(vec3(1.0), mix(shadowTint, highTint, smoothstep(0.15, 0.7, l)), s);   // green-grey lows, dirty amber highs
  col = col * (1.0 - 0.06 * s) + vec3(0.012, 0.016, 0.013) * s;                       // murky lifted blacks
  float v = smoothstep(0.92, 0.18, length(c * vec2(1.2, 1.0)));
  col *= mix(1.0, 0.45 + 0.55 * v, s);                  // oval vignette
  float g = hash(vUv * uRes + fract(uTime * 7.13) * 113.0) - 0.5;
  col += g * 0.04 * s * (0.35 + l);                    // film grain, stronger on lit areas
  col *= 1.0 - 0.035 * s * (0.5 + 0.5 * sin(uTime * 0.73)) * (0.5 + 0.5 * sin(uTime * 2.11 + 1.3));   // uneasy breathing
  if (uHl > 0.0) {                                       // outlines (after the grade, so the colours stay true)
    vec4 q0 = texture2D(tMask, vUv); vec3 m0 = q0.rgb, near = vec3(0.0), far = vec3(0.0); float gN = 0.0, gF = 0.0;
    vec2 px = 1.0 / uRes * max(1.0, uRes.y / 720.0);
    for (int i = 0; i < 16; i++) { float a = float(i) * 0.3927;
      vec2 d = vec2(cos(a), sin(a));
      vec4 qn = texture2D(tMask, vUv + d * px * 2.5), qf = texture2D(tMask, vUv + d * px * 6.0);
      near = max(near, qn.rgb); far = max(far, qf.rgb); gN = max(gN, qn.a); gF = max(gF, qf.a); }
    vec3 rim = clamp(near - m0, 0.0, 1.0), halo = clamp(far - m0, 0.0, 1.0) * 0.45;
    vec3 C[3]; C[0] = vec3(0.22, 0.62, 1.0); C[1] = vec3(1.0, 0.78, 0.1); C[2] = vec3(1.0, 0.10, 0.06);
    for (int j = 0; j < 3; j++) { float k = j == 0 ? uK.x : j == 1 ? uK.y : uK.z; float r = j == 0 ? rim.x : j == 1 ? rim.y : rim.z;
      float h = j == 0 ? halo.x : j == 1 ? halo.y : halo.z; float i0 = j == 0 ? m0.x : j == 1 ? m0.y : m0.z;
      k *= uGain; float rb = j == 2 ? 1.7 : 1.0, hb = j == 2 ? 1.6 : 1.0;   // v1.19.0 red reads as strongly as blue
      col = mix(col, C[j], clamp(r * 0.9 * k * rb, 0.0, 1.0));
      col += C[j] * (h * 0.4 * hb + i0 * 0.05) * k; }
    if (uGold > 0.0) { float k = uGold * uGain, r = clamp(gN - q0.a, 0.0, 1.0), h = clamp(gF - q0.a, 0.0, 1.0) * 0.45;   // v1.21.0 steady yellow
      col = mix(col, C[1], clamp(r * 0.9 * k, 0.0, 1.0)); col += C[1] * (h * 0.4 + q0.a * 0.05) * k; }
  }
  gl_FragColor = linearToOutputTexel(vec4(clamp(col, 0.0, 1.0), 1.0));
}`;

export function makeHorrorFilter(renderer, { samples = 4, log } = {}) {
  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples });
  const maskRT = new THREE.WebGLRenderTarget(2, 2);
  const LAYERS = { blue: 7, yellow: 6, red: 5, gold: 4 }, CH = { blue: '#ff0000', yellow: '#00ff00', red: '#0000ff', gold: '#000000' };
  // v1.21.0 custom additive blending: colour groups add RGB and leave alpha alone; 'gold' adds only alpha (its colour is black)
  const maskMats = Object.fromEntries(Object.keys(LAYERS).map(k => [k, new THREE.MeshBasicMaterial({ color: CH[k], fog: false, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: k === 'gold' ? THREE.OneFactor : THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })]));
  const groups = { blue: [], yellow: [], red: [], gold: [] }; let redPulse = false;   // v1.19.0
  const setGroup = (k, list) => { for (const o of groups[k]) o.layers.disable(LAYERS[k]); groups[k] = list ? list.filter(o => o.isMesh) : []; for (const o of groups[k]) o.layers.enable(LAYERS[k]); };
  const any = () => groups.blue.length + groups.yellow.length + groups.red.length + groups.gold.length;
  const mat = new THREE.ShaderMaterial({
    name: 'horror_filter',
    uniforms: { tScene: { value: rt.texture }, tMask: { value: maskRT.texture }, uHl: { value: 0 }, uGold: { value: 0 }, uGain: { value: 0.6 }, uK: { value: new THREE.Vector3() }, uTime: { value: 0 }, uStrength: { value: 1 }, uRes: { value: new THREE.Vector2(2, 2) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: FRAG, depthTest: false, depthWrite: false,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const post = new THREE.Scene(); post.add(quad);
  const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const size = new THREE.Vector2();
  let on = true;
  const api = {
    get on() { return on; },
    set(v) { on = v; log?.('FILTER', { action: 'toggle', on, strength: mat.uniforms.uStrength.value }); },
    strength(v) { mat.uniforms.uStrength.value = v; },
    resize() { renderer.getDrawingBufferSize(size); rt.setSize(size.x, size.y); maskRT.setSize(size.x, size.y); mat.uniforms.uRes.value.copy(size); },
    /** meshes to outline in blue (null = none) — the old hover API, = outline({ blue }) */
    highlight(list) { setGroup('blue', list); },
    /** v1.11.0 { blue, yellow, red }: mesh lists (null / missing = none) */
    outline(g) { for (const k of Object.keys(LAYERS)) setGroup(k, g?.[k] || null); redPulse = !!g?.redPulse; },
    get redPulse() { return redPulse; },
    /** v1.13.0 outline brightness 0 … 1.5 (0.6 = default, was ≈ 1.25 before) */
    outlineGain(v) { const g = Math.max(0, Math.min(1.5, +v || 0)); mat.uniforms.uGain.value = g; log?.('FILTER', { action: 'outline_gain', gain: +g.toFixed(2), percent: Math.round(g / 0.6 * 100) }); return g; },
    get gain() { return mat.uniforms.uGain.value; },
    get highlighted() { return groups.blue.length; },
    get outlined() { return { blue: groups.blue.length, yellow: groups.yellow.length, red: groups.red.length, gold: groups.gold.length }; },
    render(scene, cam, t) {
      if (!on && !any()) { renderer.render(scene, cam); return; }
      mat.uniforms.uTime.value = t;
      const strength = mat.uniforms.uStrength.value; if (!on) mat.uniforms.uStrength.value = 0;
      if (any()) {   // mask: one colour channel per group, flat, no background / shadow-map update
        const bg = scene.background, ov = scene.overrideMaterial, lm = cam.layers.mask, sm = renderer.shadowMap.autoUpdate, cc = renderer.getClearAlpha();
        scene.background = null; renderer.shadowMap.autoUpdate = false;
        renderer.setRenderTarget(maskRT); renderer.setClearColor(0x000000, 0); renderer.clear();   // v1.21.0 alpha 0 (gold)
        const ac = renderer.autoClear; renderer.autoClear = false;
        for (const k of Object.keys(LAYERS)) if (groups[k].length) { scene.overrideMaterial = maskMats[k]; cam.layers.set(LAYERS[k]); renderer.render(scene, cam); }
        renderer.autoClear = ac;
        scene.background = bg; scene.overrideMaterial = ov; cam.layers.mask = lm; renderer.shadowMap.autoUpdate = sm; renderer.setClearAlpha(cc);
        const breath = 0.3 + 0.7 * (0.5 - 0.5 * Math.cos(Math.PI * t / 0.8));   // slow (1.6 s), never a hard blink · v1.13.0 floor 0.3 (was 0.15) so it never fully vanishes
        mat.uniforms.uK.value.set(groups.blue.length ? breath : 0, groups.yellow.length ? breath : 0, groups.red.length ? (redPulse ? breath : 1) : 0);
        mat.uniforms.uGold.value = groups.gold.length ? 1 : 0;   // v1.21.0 steady, no breath
        mat.uniforms.uHl.value = 1;
      } else mat.uniforms.uHl.value = 0;
      renderer.setRenderTarget(rt); renderer.render(scene, cam);
      renderer.setRenderTarget(null); renderer.render(post, ocam);
      mat.uniforms.uStrength.value = strength;
    },
  };
  log?.('FILTER', { name: 'horror', target: 'HalfFloat', msaa_samples: samples, steps: 'tonemap,desaturate 36%,green-grey/amber grade,lifted blacks,edge fringe,vignette,grain,breathing' });
  return api;
}

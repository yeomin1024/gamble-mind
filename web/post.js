// VERSION: v0.7.0 — 2026-12-05 — horror film filter (full-screen grade pass)
// User (2026-12-05): "공포스럽고, 섬뜩한 필터를 씌워봐". The scene is rendered to a half-float target (linear HDR, no
// tone mapping — three only tone-maps when drawing to the screen) and one full-screen pass draws it to the screen:
//   tone map (renderer's ACES + exposure) → partial desaturation → sickly green-grey grade with a dirty amber
//   highlight push → lifted, murky blacks (shapes stay readable, nothing goes pure black) → slight edge colour
//   fringe → oval vignette → moving film grain → slow uneven brightness breathing.
// Off = the plain renderer path (button "공포 필터"). Strength 0–1 scales every effect together.
import * as THREE from 'three';

const FRAG = /* glsl */`
uniform sampler2D tScene;
uniform float uTime, uStrength;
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
  gl_FragColor = linearToOutputTexel(vec4(clamp(col, 0.0, 1.0), 1.0));
}`;

export function makeHorrorFilter(renderer, { samples = 4, log } = {}) {
  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples });
  const mat = new THREE.ShaderMaterial({
    name: 'horror_filter',
    uniforms: { tScene: { value: rt.texture }, uTime: { value: 0 }, uStrength: { value: 1 }, uRes: { value: new THREE.Vector2(2, 2) } },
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
    resize() { renderer.getDrawingBufferSize(size); rt.setSize(size.x, size.y); mat.uniforms.uRes.value.copy(size); },
    render(scene, cam, t) {
      if (!on) { renderer.render(scene, cam); return; }
      mat.uniforms.uTime.value = t;
      renderer.setRenderTarget(rt); renderer.render(scene, cam);
      renderer.setRenderTarget(null); renderer.render(post, ocam);
    },
  };
  log?.('FILTER', { name: 'horror', target: 'HalfFloat', msaa_samples: samples, steps: 'tonemap,desaturate 36%,green-grey/amber grade,lifted blacks,edge fringe,vignette,grain,breathing' });
  return api;
}

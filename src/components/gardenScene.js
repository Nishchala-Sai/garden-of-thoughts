// Builds the pointillist garden corner as a list of dots.
// Coordinates: x in [-A, A] (A = width / height), y in [-1, 1].
// Each dot: [x, y, THREE.Color, size(px), sway, glow, fall, layer]

import * as THREE from 'three'

// Colours here are plain sRGB hex values and the shader writes them straight
// to the screen, so skip three.js colour-space conversion.
THREE.ColorManagement.enabled = false

// Seeded random numbers: the same seed always produces the same "random"
// sequence, so the garden is painted identically on every visit and resize.
// Change GARDEN_SEED to any other whole number to try a different layout.
const GARDEN_SEED = 20261214
let seed = GARDEN_SEED
function R() {
  // mulberry32: a tiny, well-known pseudo-random generator
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const PI = Math.PI
const rr = (a, b) => a + R() * (b - a)
const pick = (a) => a[Math.floor(R() * a.length)]
const gauss = () => (R() + R() + R() + R() - 2) / 2

// ---------- Palette ----------
const LITG = ['#DCE6A0', '#CFDC7A', '#B8D070', '#EEF0C0', '#C9D98A'] // sunlit greens
const MIDG = ['#A9C46A', '#8FB25A', '#79A04F']
const SHG = ['#6E9B4A', '#5E8C45', '#4F7A3E', '#3E6B3A'] // shaded greens
const TREE = ['#C9D98A', '#A9C46A', '#DCE6A0', '#8FB25A', '#B8D070', '#79A04F', '#EEF0C0', '#F6F2CF']
const WALL_LIT = ['#F6E8C8', '#F9EED6', '#F3DDB5', '#FBF2DE', '#F5E3C0']
const WALL_SHADE = ['#CEC0BE', '#C5B8C2', '#D6C9C2', '#BDB0C2', '#CBBDB6']
const SUN = ['#F6DE8E', '#FBEFC6', '#F2CF63']
const IXORA_PASTEL = ['#FAD0D3', '#F9C4C8', '#FBDCDC', '#F8CACF']
const AJISAI_PASTEL = ['#DCD5F2', '#D6DEF6', '#E6E0F6', '#D2D9F4']

// Light -> mid -> shadow ramps for the centre-bush flowers (lit from top-left)
const ramp = (a, b, c) => [new THREE.Color(a), new THREE.Color(b), new THREE.Color(c)]
const IXORA_RAMP = ramp('#FFD3D6', '#EE6F7C', '#A8364E')
const AJISAI_RAMP = ramp('#E2E6FA', '#8FA4DE', '#4E4390')
function rampColor(g, t) {
  const c = new THREE.Color()
  return t > 0.5 ? c.copy(g[1]).lerp(g[0], (t - 0.5) * 2) : c.copy(g[2]).lerp(g[1], t * 2)
}

// Fixed, balanced layout of the 10 centre-bush flowers (bush-relative units)
const CENTRE_FLOWERS = [
  [-0.45, 0.55, 'I'], [-0.15, 0.6, 'A'], [0.15, 0.55, 'I'], [0.45, 0.58, 'A'],
  [-0.68, 0.08, 'A'], [-0.23, 0.12, 'I'], [0.23, 0.1, 'A'], [0.68, 0.08, 'I'],
  [-0.32, -0.36, 'I'], [0.32, -0.34, 'I'],
]

export function buildGarden(A) {
  seed = GARDEN_SEED // restart the sequence so every build matches
  const P = []

  // Soft vignette: the painting dissolves into the paper at its edges
  function vig(x, y) {
    const n = 0.12 * Math.sin(x * 5 + y * 3) + 0.07 * Math.sin(x * 11 - y * 7)
    const e = Math.pow(Math.abs(x) / (A * 0.97), 2.4) + Math.pow(Math.abs(y + 0.02) / 0.95, 2.2) + n
    if (e < 0.68) return 1
    if (e > 1.3) return 0
    const k = (e - 0.68) / 0.62
    if (R() < k * 0.8) return 0
    return Math.max(0.12, 1 - k * 0.9)
  }
  function add(x, y, c, s, sway, glow = 0, fall = 0, layer = 0) {
    const f = fall ? 1 : vig(x, y)
    if (!f) return
    P.push([x, y, c instanceof THREE.Color ? c : new THREE.Color(c), s * f, sway, glow, fall, layer])
  }

  // Wall geometry: an outside corner pointing at the viewer
  const top = (x) => 0.74 - (Math.abs(x) / A) * 0.3
  const base = (x) => -0.36 + (Math.abs(x) / A) * 0.2
  // Sunlight from the left: 1 = full sun, 0 = shade
  const lightF = (x) => Math.min(1, Math.max(0, 0.5 - (x / A) * 0.7))
  const green = (x, b = 0) => {
    const l = lightF(x) + b + gauss() * 0.3
    return l > 0.6 ? pick(LITG) : l > 0.35 ? pick(MIDG) : pick(SHG)
  }

  // 0 — trees inside the property, peeking over the wall
  for (let i = 0; i < 3600; i++) {
    const x = rr(-A, A), y = top(x) + 0.01 + Math.abs(gauss()) * 0.42
    const big = R() < 0.25
    add(x, y, lightF(x) > 0.5 || R() < 0.5 ? pick(TREE) : green(x), big ? rr(14, 28) : rr(5, 14), 0.7, 0, 0, 0)
  }
  for (let i = 0; i < 400; i++) {
    const x = rr(-A, A), y = top(x) + 0.05 + Math.abs(gauss()) * 0.3
    add(x, y, pick(['#E5B9A8', '#D9A090', '#EBC7B6']), rr(5, 11), 0.5, 0, 0, 0)
  }

  // 1 — the walls: warm and dappled on the left, cool shade on the right
  for (let i = 0; i < 10000; i++) {
    const x = rr(-A, A), y = rr(base(x), top(x))
    if (x < 0) {
      const l = 0.5 + 0.5 * Math.sin((x * 1.3 + y * 1.2) * 6 + Math.sin(y * 5) * 0.8)
      if (l > 0.72 && R() < 0.55) add(x, y, pick(SUN), rr(6, 13), 0, 1, 0, 1)
      else add(x, y, pick(WALL_LIT), rr(5, 12), 0, 0, 0, 1)
    } else add(x, y, R() < 0.14 ? '#B9A3DA' : pick(WALL_SHADE), rr(5, 12), 0, 0, 0, 1)
  }
  for (let i = 0; i < 650; i++) { // the corner edge
    const y = rr(base(0), top(0))
    add(rr(-0.012, 0), y, '#FFF6E2', rr(3, 6), 0, 0, 0, 1)
    add(rr(0, 0.012), y, '#ADA0AA', rr(3, 6), 0, 0, 0, 1)
  }
  for (let i = 0; i < 900; i++) { // wall coping
    const x = rr(-A, A)
    add(x, top(x) + rr(-0.012, 0.012), x < 0 ? pick(['#E2CBA4', '#D9C3A0']) : pick(['#B8AAAC', '#AEA1A6']), rr(4, 8), 0, 0, 0, 1)
  }

  // 2 — star jasmine spilling over the wall and hanging down it
  function jasmine(x, y, s = 1) {
    const lit = x < 0
    for (let k = 0; k < 5; k++) {
      const a = (k * 2 * PI) / 5 + R()
      add(x + Math.cos(a) * 0.012 * s, y + Math.sin(a) * 0.012 * s, '#FFFDF7', rr(5, 8) * s, 0.8, lit && R() < 0.3 ? 1 : 0, 0, 2)
    }
    add(x, y, '#F2E6B8', 4 * s, 0.8, 0, 0, 2)
  }
  const nearCornerTop = (x, y) => Math.abs(x) < 0.55 && y > top(x) - 0.2
  for (let i = 0; i < 3600; i++) {
    const x = rr(-A, A), y = top(x) + 0.02 - Math.abs(gauss()) * 0.14
    if (nearCornerTop(x, y) && R() < 0.5) continue
    if (R() < 0.09) jasmine(x, y)
    else add(x, y, green(x, -0.15), rr(5, 13), 0.9, 0, 0, 2)
  }
  function vine(x, n) {
    let y = top(x) + 0.01, a = -PI / 2 + rr(-0.3, 0.3)
    for (let i = 0; i < n; i++) {
      a += rr(-0.3, 0.3)
      a += (-PI / 2 - a) * 0.08
      x += Math.cos(a) * 0.016
      y += Math.sin(a) * 0.016
      if (y < base(x) + 0.12 || Math.abs(x) < 0.02) break
      for (let k = 0; k < 3; k++) add(x + gauss() * 0.03, y + gauss() * 0.03, green(x, -0.15), rr(5, 11), 0.9, 0, 0, 2)
      if (R() < 0.18) jasmine(x + gauss() * 0.03, y + gauss() * 0.03)
    }
  }
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? 1 : -1
    let x = s * rr(0.08, A * 0.95)
    if (Math.abs(x) < 0.5 && R() < 0.5) x = s * rr(0.5, A * 0.95)
    vine(x, Math.floor(rr(22, 54)))
  }

  // 3 — the earth path in front, with the bush's soft shadow to the right
  for (let i = 0; i < 6000; i++) {
    const x = rr(-A, A), y = rr(-1.05, base(x))
    const sc = 1 + Math.max(0, -y) * 0.7
    const r = R(), l = lightF(x) + gauss() * 0.2
    const c = r < 0.15 ? pick(['#C9D98A', '#DCE6A0', '#B8D070'])
      : r < 0.22 ? pick(['#D9A47E', '#C98E6A'])
      : l > 0.5 ? pick(['#F2D4B5', '#F5DEC4', '#F0C9A8', '#F6E0C2'])
      : pick(['#E8B994', '#E9C7A0', '#DDB39A', '#D9B0A0'])
    add(x, y, c, rr(5, 12) * sc, 0, 0, 0, 3)
  }
  for (let i = 0; i < 600; i++) {
    const a = rr(0, PI * 2), r = Math.sqrt(R())
    add(0.5 + Math.cos(a) * 0.5 * r, -0.68 + Math.sin(a) * 0.12 * r, pick(['#D2AE9C', '#CBA898', '#D6B4A0']), rr(6, 11), 0, 0, 0, 3)
  }

  // 4 — low flower bed along the base of the walls
  for (let i = 0; i < 2600; i++) {
    const x = rr(-A, A), y = base(x) - Math.abs(gauss()) * 0.09
    add(x, y, green(x), rr(5, 12), 0.8, 0, 0, 4)
  }

  // 5 — bushes: one big one at the corner, two small ones on each side
  const bushes = []
  function mound(cx, cy, rx, ry, n, smin, smax) {
    bushes.push([cx, cy, rx, ry])
    for (let i = 0; i < n; i++) {
      const a = rr(0, PI * 2), r = Math.sqrt(R())
      const m = 1 + 0.12 * Math.sin(a * 7 + cx * 9) + 0.06 * Math.sin(a * 13)
      const x = cx + Math.cos(a) * rx * r * m, y = cy + Math.sin(a) * ry * r * m
      const sh = (-(x - cx) / rx * 0.8 + (y - cy) / ry * 0.6) * r + (lightF(x) - 0.5) * 0.6
      const col = sh > 0.3 ? pick(LITG) : sh > -0.1 ? pick(MIDG) : pick(SHG)
      add(x, y, col, rr(smin, smax) * (1 + Math.max(0, -y) * 0.4), 1, sh > 0.5 && R() < 0.15 ? 1 : 0, 0, 5)
    }
  }
  for (const s of [-1, 1]) {
    mound(s * A * 0.55, base(A * 0.55) - 0.02, 0.2, 0.12, 700, 5, 12)
    mound(s * A * 0.85, base(A * 0.85) - 0.04, 0.22, 0.13, 700, 5, 12)
  }
  mound(0, -0.47, 0.62, 0.36, 5200, 6, 18)

  // 6 — flowers
  function cluster(x, y, r, n, cols, smin, smax, gradient) {
    for (let i = 0; i < n; i++) {
      const t = rr(0, PI * 2), d = Math.sqrt(R()) * r
      const dx = Math.cos(t) * d, dy = Math.sin(t) * d * 0.9, px = x + dx, py = y + dy
      let c
      if (gradient) {
        // lighter on the upper-left of each cluster and of the bush as a whole
        const lv = 0.5 + 0.38 * ((-dx + dy) / r) * 0.7 + 0.4 * ((-px / 0.62) * 0.6 + ((py + 0.47) / 0.36) * 0.5) + gauss() * 0.12
        c = rampColor(gradient, Math.min(1, Math.max(0, lv)))
      } else c = pick(cols)
      add(px, py, c, rr(smin, smax), 1, gradient && px < -0.1 && R() < 0.08 ? 1 : 0, 0, 6)
    }
  }
  CENTRE_FLOWERS.forEach(([u, v, type]) => {
    const x = u * 0.62 + rr(-0.015, 0.015), y = -0.47 + v * 0.36 + rr(-0.01, 0.01)
    if (type === 'A') cluster(x, y, 0.095, 140, null, 6, 15, AJISAI_RAMP)
    else cluster(x, y, 0.065, 95, null, 6, 13.5, IXORA_RAMP)
  })
  const placed = []
  for (const [cx, cy, rx, ry] of bushes) {
    if (rx > 0.5) continue // centre bush already done
    let k = 0
    for (let t = 0; t < 200; t++) {
      const a = rr(0, PI * 2), r = Math.sqrt(R()) * 0.8
      const x = cx + Math.cos(a) * rx * r, y = cy + Math.sin(a) * ry * r
      if (y < -0.98) continue
      if (placed.every((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 > 0.01)) {
        placed.push([x, y])
        k++
        if (k % 3 === 0) cluster(x, y, 0.045, 40, AJISAI_PASTEL, 4, 10)
        else cluster(x, y, 0.032, 26, IXORA_PASTEL, 4, 9)
      }
    }
  }

  // Fine speckle around the edge of the painting
  for (let i = 0; i < 1400; i++) {
    const a = rr(0, PI * 2), x = Math.cos(a) * A * rr(0.85, 1.05), y = Math.sin(a) * rr(0.82, 1.0)
    P.push([x, y, new THREE.Color(pick(['#A9C46A', '#C9D98A', '#D9A47E', '#E8B994', '#79A04F', '#EEF0C0'])), rr(1.5, 3.5), 0.3, 0, 0, 3])
  }

  // 7 — a few jasmine petals drifting down
  for (let i = 0; i < 30; i++) add(rr(-A * 0.8, A * 0.8), 0, '#FFFDF7', rr(6, 9), 0, 0, rr(0.03, 0.06), 7)

  P.sort((a, b) => a[7] - b[7]) // paint back to front
  return P
}

// Turns the dot list into GPU buffers
export function toGeometry(P) {
  const N = P.length
  const f32 = (n) => new Float32Array(n)
  const pos = f32(N * 3), start = f32(N * 3), col = f32(N * 3)
  const size = f32(N), sway = f32(N), phase = f32(N), glow = f32(N), delay = f32(N), fall = f32(N)
  P.forEach((p, i) => {
    pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]
    start[i * 3] = p[0] * 1.6 + gauss() * 0.8
    start[i * 3 + 1] = p[1] + gauss() * 1.2 + 0.2
    col[i * 3] = p[2].r; col[i * 3 + 1] = p[2].g; col[i * 3 + 2] = p[2].b
    size[i] = p[3]; sway[i] = p[4]; phase[i] = R() * 6.283; glow[i] = p[5]; fall[i] = p[6]
    delay[i] = p[7] * 0.18 + R() * 1.0
  })
  const geo = new THREE.BufferGeometry()
  const set = (name, arr, n) => geo.setAttribute(name, new THREE.BufferAttribute(arr, n))
  set('position', pos, 3); set('aStart', start, 3); set('aColor', col, 3)
  set('aSize', size, 1); set('aSway', sway, 1); set('aPhase', phase, 1)
  set('aGlow', glow, 1); set('aDelay', delay, 1); set('aFall', fall, 1)
  return geo
}

export const vertexShader = /* glsl */ `
attribute vec3 aColor;
attribute vec3 aStart;
attribute float aSize, aSway, aPhase, aGlow, aDelay, aFall;
uniform float uTime, uPx, uMotion;
uniform float uProgress; // 0 = garden, 1 = fully dispersed (driven by scroll)
varying vec3 vColor;
varying float vAlpha;

// cheap per-dot random number in [0, 1), so every dot leaves differently
float hash(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  // dots drift in from a scatter and settle into the painting
  float t = clamp((uTime - aDelay) / 2.6, 0., 1.);
  t = 1. - pow(1. - t, 3.);
  vec3 p = mix(aStart, position, t);
  if (aFall > 0.) {
    p.y = 1.1 - mod(uTime * aFall + aPhase * 0.37, 2.3);
    p.x = position.x + sin(uTime * 0.7 + aPhase) * 0.08;
  }
  // gentle breeze
  p.x += sin(uTime * 1.1 + aPhase + p.y * 4.) * 0.006 * aSway * uMotion;
  p.y += cos(uTime * 0.8 + aPhase) * 0.003 * aSway * uMotion;
  vAlpha = 0.8;
  if (aGlow > 0.5) vAlpha = 0.55 + 0.3 * sin(uTime * 1.3 + aPhase) * uMotion;
  vAlpha *= 0.2 + 0.8 * t;
  if (aFall > 0.) vAlpha *= uMotion;

  // ---- "Discover" transition ----
  // With reduced motion uMotion is 0, so the dots stay still and the page
  // simply cross-fades (handled in CSS).
  float pr = uProgress * uMotion;
  float h1 = hash(position.xy);
  float h2 = hash(position.yx + 3.7);
  // a) walking towards the wall: everything spreads out from the centre
  float walk = smoothstep(0.0, 0.75, pr);
  p.xy *= 1. + 0.9 * walk * walk;
  // b) dispersal: each dot drifts mostly outward, but with its own twist
  float drift = smoothstep(0.2, 1.0, pr);
  vec2 outward = normalize(p.xy + vec2(0.0001));
  float ang = h1 * 6.2832;
  vec2 dir = normalize(mix(outward, vec2(cos(ang), sin(ang)), 0.55));
  p.xy += dir * drift * drift * (0.25 + 0.6 * h2); // drift^2: an unhurried start
  // each dot fades into the paper at its own moment, slowly and overlapping
  float fadeStart = 0.25 + 0.35 * h1;
  vAlpha *= 1. - smoothstep(fadeStart, fadeStart + 0.4, pr);

  vColor = aColor;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  gl_PointSize = aSize * uPx * (1.0 + 0.15 * aGlow * sin(uTime + aPhase) * uMotion)
               * (1. + 0.5 * walk); // nearer dots look bigger
}`

export const fragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.42, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
}`

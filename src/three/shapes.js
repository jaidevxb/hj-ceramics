import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────
//  Procedural ceramics. Every piece is "thrown" exactly like the real
//  thing — a 2D wall profile spun around an axis (a lathe), with real wall
//  thickness, a rolled lip, and pulled handles / spouts where needed.
// ─────────────────────────────────────────────────────────────

const v2 = (x, y) => new THREE.Vector2(x, y)
const v3 = (x, y, z) => new THREE.Vector3(x, y, z)

/**
 * Build a hollow, walled vessel from its outer profile.
 * outer: [[radius, height], ...] from the centre of the base to the rim.
 */
export function shell(outer, thickness = 0.045, { res = 110, segments = 128 } = {}) {
  const curve = new THREE.SplineCurve(outer.map(([x, y]) => v2(x, y)))
  const pts = curve.getSpacedPoints(res)
  const inner = []
  for (let i = pts.length - 1; i >= 0; i--) {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    let tx = b.x - a.x
    let ty = b.y - a.y
    const l = Math.hypot(tx, ty) || 1
    tx /= l
    ty /= l
    inner.push(v2(Math.max(0.0001, pts[i].x - ty * thickness), pts[i].y + tx * thickness))
  }
  // rolled lip: a few points arcing over the rim
  const rim = pts[pts.length - 1]
  const rimIn = inner[0]
  const lip = []
  const mid = v2((rim.x + rimIn.x) / 2, (rim.y + rimIn.y) / 2)
  const r = thickness / 2
  const ang0 = Math.atan2(rim.y - mid.y, rim.x - mid.x)
  for (let k = 1; k < 6; k++) {
    const a = ang0 + (Math.PI * k) / 6
    lip.push(v2(mid.x + Math.cos(a) * r, mid.y + Math.sin(a) * r))
  }
  pts[0].x = 0.0001
  const all = [...pts, ...lip, ...inner]
  const geo = new THREE.LatheGeometry(all, segments)

  // "vessel space" for hand-painting: v = distance travelled along the wall
  // from the centre of the base (0) to the rim (1). Inside and outside share
  // the same v, so a band painted at the rim wraps over the lip naturally.
  const along = [0]
  for (let i = 1; i < pts.length; i++) along.push(along[i - 1] + pts[i].distanceTo(pts[i - 1]))
  const total = along[along.length - 1]
  const vs = [
    ...along.map((d) => d / total),
    ...lip.map(() => 1),
    ...inner.map((_, k) => along[pts.length - 1 - k] / total),
  ]
  return paintable(geo, vs)
}

/** Rewrite a lathe's v coordinate and flag it as paintable. */
function paintable(geo, vs) {
  const uv = geo.attributes.uv
  const P = vs.length
  for (let i = 0; i < uv.count; i++) uv.setY(i, vs[i % P])
  geo.setAttribute('decalMask', new THREE.BufferAttribute(new Float32Array(uv.count).fill(1), 1))
  return geo
}

/** Solid lathe (lids, knobs) from a closed profile. */
export function solid(profile, segments = 96) {
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => v2(x, y)))
  const pts = curve.getSpacedPoints(60)
  const geo = new THREE.LatheGeometry(pts, segments)
  // lids: paint radiates from the knob outwards, rim band at the edge
  return paintable(geo, pts.map((_, i) => Math.min(1, (i / (pts.length - 1)) * 1.6)))
}

/** Pulled handle — a C of clay attached to the wall. */
function handle({ radius = 0.26, tube = 0.055, arc = Math.PI * 1.15, side = 1, x, y, sy = 1.25 }) {
  const g = new THREE.TorusGeometry(radius, tube, 20, 64, arc)
  g.scale(1, sy, 0.62)
  g.rotateZ(side > 0 ? -arc / 2 : Math.PI - arc / 2)
  g.translate(x, y, 0)
  return g
}

function mesh(geo, mat, cb) {
  // handles, spouts and knobs stay plain glaze
  if (!geo.attributes.decalMask) {
    geo.setAttribute('decalMask', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1))
  }
  const m = new THREE.Mesh(geo, mat)
  m.castShadow = true
  m.receiveShadow = true
  cb?.(m)
  return m
}

// ── profiles ────────────────────────────────────────────────
export const PROFILES = {
  vessel: [
    [0, 0], [0.34, 0.0], [0.44, 0.06], [0.58, 0.32], [0.66, 0.66], [0.62, 0.98],
    [0.46, 1.3], [0.3, 1.56], [0.25, 1.74], [0.27, 1.86], [0.35, 1.95],
  ],
  moonjar: [
    [0, 0], [0.3, 0], [0.36, 0.04], [0.6, 0.25], [0.74, 0.6], [0.72, 0.95],
    [0.56, 1.24], [0.34, 1.38], [0.32, 1.46], [0.34, 1.5],
  ],
  budvase: [
    [0, 0], [0.24, 0], [0.32, 0.08], [0.38, 0.3], [0.32, 0.55], [0.14, 0.82],
    [0.1, 1.05], [0.11, 1.2], [0.16, 1.28],
  ],
  planter: [
    [0, 0], [0.46, 0], [0.5, 0.04], [0.56, 0.3], [0.62, 0.72], [0.7, 0.8], [0.74, 0.86],
  ],
  plate: [[0, 0.03], [0.55, 0.03], [0.7, 0.04], [0.92, 0.09], [1.06, 0.16], [1.12, 0.2]],
  bowl: [[0, 0], [0.26, 0], [0.3, 0.03], [0.5, 0.14], [0.72, 0.38], [0.84, 0.62], [0.88, 0.7]],
  pastabowl: [[0, 0], [0.4, 0], [0.48, 0.03], [0.72, 0.12], [0.98, 0.3], [1.1, 0.38]],
  mug: [[0, 0], [0.4, 0], [0.45, 0.04], [0.47, 0.2], [0.47, 0.9], [0.48, 1.02]],
  cup: [[0, 0.08], [0.2, 0.08], [0.25, 0.1], [0.36, 0.3], [0.42, 0.56], [0.44, 0.62]],
  saucer: [[0, 0], [0.38, 0], [0.5, 0.03], [0.68, 0.08], [0.76, 0.12]],
  kulhad: [[0, 0], [0.24, 0], [0.27, 0.03], [0.34, 0.4], [0.42, 0.86], [0.44, 0.92]],
  teapot: [
    [0, 0], [0.4, 0], [0.48, 0.05], [0.64, 0.24], [0.68, 0.44], [0.6, 0.66], [0.42, 0.8],
    [0.32, 0.84], [0.3, 0.88],
  ],
  pitcher: [
    [0, 0], [0.38, 0], [0.44, 0.06], [0.54, 0.4], [0.5, 0.78], [0.36, 1.06], [0.34, 1.24],
    [0.4, 1.36],
  ],
  platter: [[0, 0.03], [0.6, 0.03], [0.85, 0.06], [1.08, 0.16], [1.16, 0.22]],
  pinch: [[0, 0], [0.16, 0], [0.2, 0.02], [0.32, 0.12], [0.4, 0.24], [0.42, 0.28]],
  baker: [[0, 0], [0.7, 0], [0.78, 0.04], [0.82, 0.2], [0.84, 0.44], [0.86, 0.5]],
  canister: [[0, 0], [0.42, 0], [0.47, 0.05], [0.5, 0.3], [0.5, 1.0], [0.48, 1.06]],
  diya: [[0, 0], [0.18, 0], [0.24, 0.03], [0.38, 0.14], [0.46, 0.24], [0.5, 0.28]],
}

// ── builders ────────────────────────────────────────────────
const builders = {
  vessel: (m) => [mesh(shell(PROFILES.vessel, 0.05), m)],
  moonjar: (m) => [mesh(shell(PROFILES.moonjar, 0.05), m)],
  budvase: (m) => [mesh(shell(PROFILES.budvase, 0.04), m)],
  planter: (m) => [
    mesh(shell(PROFILES.planter, 0.06), m),
    mesh(shell([[0, 0], [0.6, 0], [0.7, 0.04], [0.78, 0.1]], 0.04), m, (s) => (s.position.y = -0.11)),
  ],
  plate: (m) => [mesh(shell(PROFILES.plate, 0.05, { segments: 160 }), m)],
  bowl: (m) => [mesh(shell(PROFILES.bowl, 0.045), m)],
  pastabowl: (m) => [mesh(shell(PROFILES.pastabowl, 0.045, { segments: 160 }), m)],
  mug: (m) => [
    mesh(shell(PROFILES.mug, 0.045), m),
    mesh(handle({ x: 0.47, y: 0.54, radius: 0.25, tube: 0.058 }), m),
  ],
  cup: (m) => [
    mesh(shell(PROFILES.saucer, 0.035, { segments: 140 }), m),
    mesh(shell(PROFILES.cup, 0.035), m),
    mesh(handle({ x: 0.4, y: 0.4, radius: 0.14, tube: 0.038, sy: 1.15 }), m),
  ],
  kulhad: (m) => [mesh(shell(PROFILES.kulhad, 0.05), m)],
  teapot: (m) => {
    const lid = solid([[0.0001, 1.06], [0.06, 1.05], [0.07, 1.0], [0.12, 0.95], [0.25, 0.9], [0.33, 0.87], [0.33, 0.85], [0.0001, 0.85]])
    const knob = new THREE.SphereGeometry(0.075, 24, 16).translate(0, 1.1, 0)
    const spoutCurve = new THREE.CatmullRomCurve3([v3(0.5, 0.3, 0), v3(0.74, 0.4, 0), v3(0.88, 0.62, 0), v3(1.0, 0.82, 0)])
    const spout = new THREE.TubeGeometry(spoutCurve, 40, 0.075, 18, false)
    // taper spout towards the tip
    const p = spout.attributes.position
    for (let i = 0; i < p.count; i++) {
      const vtx = v3(p.getX(i), p.getY(i), p.getZ(i))
      const t = Math.min(1, Math.max(0, (vtx.x - 0.5) / 0.5))
      const c = spoutCurve.getPoint(t)
      vtx.sub(c).multiplyScalar(1.35 - t * 0.6).add(c)
      p.setXYZ(i, vtx.x, vtx.y, vtx.z)
    }
    spout.computeVertexNormals()
    return [
      mesh(shell(PROFILES.teapot, 0.045), m),
      mesh(lid, m),
      mesh(knob, m),
      mesh(spout, m),
      mesh(handle({ x: -0.64, y: 0.44, radius: 0.27, tube: 0.06, side: -1, sy: 1.1 }), m),
    ]
  },
  pitcher: (m) => {
    const lipCurve = new THREE.CatmullRomCurve3([v3(0.33, 1.22, 0), v3(0.42, 1.33, 0), v3(0.52, 1.38, 0)])
    return [
      mesh(shell(PROFILES.pitcher, 0.045), m),
      mesh(new THREE.TubeGeometry(lipCurve, 16, 0.05, 12, false), m),
      mesh(handle({ x: -0.44, y: 0.82, radius: 0.32, tube: 0.06, side: -1, sy: 1.35 }), m),
    ]
  },
  platter: (m) => [mesh(shell(PROFILES.platter, 0.05, { segments: 160 }), m, (s) => s.scale.set(1.35, 1, 0.92))],
  pinch: (m) => [
    mesh(shell(PROFILES.pinch, 0.035), m, (s) => s.position.set(-0.56, 0, 0.33)),
    mesh(shell(PROFILES.pinch, 0.035), m, (s) => s.position.set(0.56, 0, 0.33)),
    mesh(shell(PROFILES.pinch, 0.035), m, (s) => s.position.set(0, 0, -0.65)),
  ],
  baker: (m) => {
    const lid = solid([[0.0001, 0.78], [0.2, 0.76], [0.5, 0.68], [0.78, 0.56], [0.9, 0.52], [0.9, 0.5], [0.0001, 0.5]], 140)
    const knob = solid([[0.0001, 0.88], [0.09, 0.88], [0.11, 0.84], [0.06, 0.78], [0.0001, 0.77]])
    const lug = () => new THREE.TorusGeometry(0.11, 0.04, 14, 30, Math.PI).rotateZ(-Math.PI / 2).scale(1, 0.6, 1.3).translate(0.84, 0.38, 0)
    return [
      mesh(shell(PROFILES.baker, 0.05, { segments: 160 }), m),
      mesh(lid, m),
      mesh(knob, m),
      mesh(lug(), m),
      mesh(lug().rotateY(Math.PI), m),
    ]
  },
  canister: (m) => {
    const lid = solid([[0.0001, 1.18], [0.12, 1.17], [0.36, 1.12], [0.5, 1.07], [0.51, 1.04], [0.0001, 1.04]], 120)
    const knob = new THREE.SphereGeometry(0.08, 24, 16).scale(1, 0.75, 1).translate(0, 1.22, 0)
    return [mesh(shell(PROFILES.canister, 0.045), m), mesh(lid, m), mesh(knob, m)]
  },
  diya: (m) => [mesh(shell(PROFILES.diya, 0.04), m, (s) => s.scale.set(1, 1, 0.86))],
  set: (m) => [
    mesh(shell(PROFILES.plate, 0.05, { segments: 160 }), m, (s) => s.position.set(-0.25, 0, 0.15)),
    mesh(shell(PROFILES.bowl, 0.045), m, (s) => {
      s.scale.setScalar(0.62)
      s.position.set(-0.25, 0.085, 0.15)
    }),
    ...[mesh(shell(PROFILES.mug, 0.045), m), mesh(handle({ x: 0.47, y: 0.54, radius: 0.25, tube: 0.058 }), m)].map((x) => {
      x.scale.setScalar(0.62)
      x.position.set(1.3, 0.03, -0.8)
      return x
    }),
  ],
}

// camera elevation (degrees) that flatters each form
export const VIEW_ELEVATION = {
  plate: 42, platter: 46, pastabowl: 34, pinch: 34, set: 30, diya: 34, bowl: 22, saucer: 30, baker: 18,
}

/** Build any product shape as a Group, sitting on y=0, centred on x/z. */
export function buildShape(shapeKey, material) {
  const group = new THREE.Group()
  const make = builders[shapeKey] ?? builders.vessel
  make(material).forEach((m) => group.add(m))
  return group
}

/** Scale + centre a group so its largest dimension equals `size`. */
export function fitGroup(group, size = 2) {
  const box = new THREE.Box3().setFromObject(group)
  const dim = box.getSize(new THREE.Vector3())
  const s = size / Math.max(dim.x, dim.y, dim.z)
  const center = box.getCenter(new THREE.Vector3())
  const wrap = new THREE.Group()
  group.position.sub(center)
  wrap.add(group)
  wrap.scale.setScalar(s)
  return wrap
}

export function disposeGroup(obj) {
  obj.traverse((o) => o.geometry?.dispose())
}

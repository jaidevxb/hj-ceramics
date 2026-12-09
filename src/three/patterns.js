import * as THREE from 'three'

// ─────────────────────────────────────────────────────────────
//  Procedural hand-painting.
//  Each design is painted onto a canvas laid out in "vessel space":
//    x → once around the piece (seamless)
//    y → from the centre of the base (bottom) to the rim (top)
//  Strokes are built from many short, slightly jittered dabs that swell and
//  taper, so the paint looks like it came off a brush instead of a printer.
// ─────────────────────────────────────────────────────────────

const W = 2048
const H = 1024
const Y = (v) => (1 - v) * H
const TAU = Math.PI * 2

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

/** Draw fn at x and its horizontal wrap-arounds so the texture is seamless. */
function wrap(x, margin, fn) {
  fn(x)
  if (x < margin) fn(x + W)
  if (x > W - margin) fn(x - W)
}

/** A tapered, slightly uneven brush stroke along a polyline. */
function brush(g, pts, width, color, r, { taper = true } = {}) {
  // enamel paint is opaque: vary the *tone* along the stroke (load running
  // out, pigment pooling) rather than its transparency, so dabs don't bead
  const base = hexRgb(color)
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const n = pts.length
  let load = 0.92 + r() * 0.08
  for (let i = 0; i < n - 1; i++) {
    const t = i / (n - 1)
    const prof = taper ? Math.max(0.28, Math.pow(Math.sin(Math.PI * (0.04 + t * 0.92)), 0.55)) : 1
    load = Math.min(1, Math.max(0.78, load + (r() - 0.55) * 0.03))
    const k = 1 + (1 - load) * 0.9
    g.strokeStyle = `rgb(${Math.min(255, base[0] * k)},${Math.min(255, base[1] * k)},${Math.min(255, base[2] * k)})`
    g.lineWidth = width * prof * (0.9 + r() * 0.2)
    g.beginPath()
    g.moveTo(pts[i][0], pts[i][1])
    g.lineTo(pts[i + 1][0], pts[i + 1][1])
    g.stroke()
  }
  g.restore()
}

/** Sample a parametric curve into points. */
function curve(fn, steps = 40) {
  const out = []
  for (let i = 0; i <= steps; i++) out.push(fn(i / steps))
  return out
}

/** An irregular painted dab / blob. */
function blob(g, cx, cy, rx, ry, rot, color, r, alpha = 0.92) {
  g.save()
  g.translate(cx, cy)
  g.rotate(rot)
  g.globalAlpha = alpha * (0.85 + r() * 0.15)
  g.fillStyle = color
  g.beginPath()
  const k = 26
  for (let i = 0; i <= k; i++) {
    const a = (i / k) * TAU
    const n = 1 + (r() - 0.5) * 0.14
    const x = Math.cos(a) * rx * n
    const y = Math.sin(a) * ry * n
    i ? g.lineTo(x, y) : g.moveTo(x, y)
  }
  g.closePath()
  g.fill()
  g.restore()
}

/** A brush-loaded petal: swollen belly, pointed tip. angle 0 points up. */
function petal(g, x, y, len, wid, angle, fill, r, { stroke, strokeW = 3, alpha = 0.9 } = {}) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  const j = () => 1 + (r() - 0.5) * 0.12
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(-wid * j(), -len * 0.25, -wid * 0.7 * j(), -len * 0.8, 0, -len * j())
  g.bezierCurveTo(wid * 0.7 * j(), -len * 0.8, wid * j(), -len * 0.25, 0, 0)
  g.closePath()
  if (fill) {
    g.globalAlpha = alpha * (0.85 + r() * 0.15)
    g.fillStyle = fill
    g.fill()
  }
  if (stroke) {
    g.globalAlpha = 0.95
    g.strokeStyle = stroke
    g.lineWidth = strokeW
    g.stroke()
  }
  g.restore()
}

/** A wobbly band all the way round. */
function band(g, v, width, color, r, { wobble = 3, alpha = 0.92, pieces = 4 } = {}) {
  const phase = r() * TAU
  const k = 2 + Math.floor(r() * 3)
  const len = (W + 160) / pieces
  for (let p = 0; p < pieces; p++) {
    const x0 = -80 + p * len - 20
    const x1 = x0 + len + 40
    const pts = curve((t) => {
      const x = x0 + (x1 - x0) * t
      return [x, Y(v) + Math.sin((x / W) * TAU * k + phase) * wobble + (r() - 0.5) * 1.5]
    }, 60)
    brush(g, pts, width, color, r, { taper: false })
  }
}

/** Radial petals around the centre of the base / plate. */
function rosette(g, n, reach, color, r, accent) {
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * W
    wrap(x, W / n, (xx) => {
      g.save()
      g.globalAlpha = 0.9
      g.fillStyle = color
      g.beginPath()
      g.moveTo(xx - W / n / 2.4, H)
      g.quadraticCurveTo(xx - W / n / 2.6, Y(reach * 0.75), xx, Y(reach))
      g.quadraticCurveTo(xx + W / n / 2.6, Y(reach * 0.75), xx + W / n / 2.4, H)
      g.fill()
      g.restore()
      if (accent) blob(g, xx, Y(reach * 0.45), 7, 7, 0, accent, r)
    })
  }
}

// ── designs ──────────────────────────────────────────────────
const DESIGNS = {
  kolam(g, r) {
    const red = '#9B2A1F'
    const yel = '#D99A1E'
    band(g, 0.975, 8, red, r)
    band(g, 0.948, 3, red, r, { wobble: 2 })
    // shoulder zig-zag
    const zz = curve((t) => {
      const x = -40 + (W + 80) * t
      const tri = Math.abs(((x / (W / 36)) % 2 + 2) % 2 - 1)
      return [x, Y(0.865) + (tri - 0.5) * 26]
    }, 400)
    brush(g, zz, 4, red, r, { taper: false })

    // the pulli kolam chain: two crossing lines weaving around a row of dots
    const c = Y(0.56)
    const A = 64
    const D = W / 14
    for (const sgn of [1, -1]) {
      for (let s = 0; s < 4; s++) {
        const x0 = -D + s * ((W + 2 * D) / 4)
        const pts = curve((t) => {
          const x = x0 + ((W + 2 * D) / 4 + 12) * t
          return [x, c + sgn * A * Math.sin((Math.PI * x) / D)]
        }, 80)
        brush(g, pts, 7, red, r, { taper: false })
      }
    }
    for (let k = 0; k < 14; k++) {
      const xe = D / 2 + k * D
      wrap(xe, 120, (x) => {
        blob(g, x, c, 12, 12, 0, yel, r)
        // little loops above and below each eye
        for (const dir of [-1, 1]) {
          const cy = c + dir * (A + 34)
          const loop = curve((t) => {
            const a = t * TAU
            return [x + Math.sin(a) * 15, cy + dir * (Math.cos(a) * -22 + 22) - dir * 22]
          }, 30)
          brush(g, loop, 5, red, r, { taper: false })
          blob(g, x, cy + dir * 4, 5, 5, 0, yel, r)
        }
      })
    }
    // foot: alternating dots
    for (let k = 0; k < 32; k++) blob(g, (k + 0.5) * (W / 32), Y(0.24), 8, 8, 0, k % 2 ? yel : red, r)
    band(g, 0.205, 3, red, r)
    rosette(g, 8, 0.09, red, r, yel)
  },

  indigo(g, r) {
    const cob = '#1C3F8F'
    const tur = '#2E9CA6'
    band(g, 0.978, 9, cob, r)
    // scalloped rim
    const n = 24
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * (W / n)
      wrap(x, 60, (xx) => {
        const rr = W / n / 2 - 4
        const arc = curve((t) => [xx - rr + 2 * rr * t, Y(0.962) + Math.sin(Math.PI * t) * rr * 0.75], 20)
        brush(g, arc, 4, tur, r, { taper: false })
        blob(g, xx, Y(0.962) + rr * 0.38, 4, 4, 0, cob, r)
      })
    }
    // trailing vine
    const vine = curve((t) => {
      const x = -40 + (W + 80) * t
      return [x, Y(0.55) + Math.sin((x / W) * TAU * 6) * 46]
    }, 300)
    brush(g, vine, 5, tur, r, { taper: false })
    // rosettes on the crests, leaves in the troughs
    for (let k = 0; k < 6; k++) {
      const xr = (k + 0.25) * (W / 6)
      wrap(xr, 150, (x) => {
        const cy = Y(0.55) - 46
        for (let p = 0; p < 8; p++) {
          const a = (p / 8) * TAU + r() * 0.1
          blob(g, x + Math.cos(a) * 34, cy + Math.sin(a) * 30, 30, 13, a, cob, r)
        }
        blob(g, x, cy, 15, 15, 0, tur, r)
        blob(g, x, cy, 6, 6, 0, cob, r)
      })
      const xl = (k + 0.75) * (W / 6)
      wrap(xl, 150, (x) => {
        const cy = Y(0.55) + 46
        petal(g, x, cy, 58, 18, -0.7, tur, r)
        petal(g, x, cy, 58, 18, 0.7, tur, r)
        petal(g, x, cy, 44, 14, Math.PI, cob, r)
      })
    }
    for (let k = 0; k < 48; k++) blob(g, (k + 0.5) * (W / 48), Y(0.72), 4.5, 4.5, 0, cob, r)
    band(g, 0.25, 7, cob, r)
    band(g, 0.215, 3, tur, r)
    rosette(g, 12, 0.08, cob, r)
  },

  paisley(g, r) {
    const saf = '#DC8B1B'
    const mar = '#7C1D2C'
    band(g, 0.976, 7, mar, r)
    for (let k = 0; k < 44; k++) blob(g, (k + 0.5) * (W / 44), Y(0.947), 5.5, 5.5, 0, saf, r)

    const mango = (x, y, R, flip) => {
      g.save()
      g.translate(x, y)
      g.scale(flip ? -1 : 1, 1)
      g.rotate(-0.15)
      const path = (s) => {
        g.beginPath()
        g.moveTo(-R * s, 0)
        g.bezierCurveTo(-R * s, -R * 1.5 * s, R * 0.2 * s, -R * 2.0 * s, R * 0.95 * s, -R * 2.35 * s)
        g.bezierCurveTo(R * 0.55 * s, -R * 1.65 * s, R * 1.15 * s, -R * 0.95 * s, R * s, 0)
        g.arc(0, 0, R * s, 0, Math.PI)
        g.closePath()
      }
      path(1)
      g.globalAlpha = 0.92
      g.fillStyle = saf
      g.fill()
      g.lineWidth = 4
      g.strokeStyle = mar
      g.stroke()
      path(0.5)
      g.fillStyle = mar
      g.fill()
      g.restore()
      for (let d = 0; d < 9; d++) {
        const a = Math.PI * (0.05 + (d / 8) * 0.9)
        blob(g, x + Math.cos(a) * R * 1.4 * (flip ? -1 : 1), y + Math.sin(a) * R * 1.35, 4, 4, 0, mar, r)
      }
    }
    for (let k = 0; k < 7; k++) {
      const x = (k + 0.5) * (W / 7)
      wrap(x, 160, (xx) => mango(xx, Y(0.5), 46, k % 2 === 1))
    }
    const wave = curve((t) => {
      const x = -40 + (W + 80) * t
      return [x, Y(0.22) + Math.sin((x / W) * TAU * 40) * 9]
    }, 700)
    brush(g, wave, 4, mar, r, { taper: false })
    rosette(g, 10, 0.085, saf, r, mar)
  },

  lotus(g, r) {
    const pink = '#C8607A'
    const grn = '#3F6E52'
    const gold = '#B8925A'
    const n = 10
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * (W / n)
      wrap(x, 200, (xx) => {
        petal(g, xx - 18, Y(0.2), 210, 62, -0.55, grn, r, { alpha: 0.85 })
        petal(g, xx + 18, Y(0.2), 210, 62, 0.55, grn, r, { alpha: 0.85 })
      })
    }
    for (let k = 0; k < n; k++) {
      const x = k * (W / n)
      wrap(x, 200, (xx) => {
        petal(g, xx, Y(0.2), 330, 96, 0, pink, r, { stroke: gold, strokeW: 3.5 })
        brush(g, curve((t) => [xx + Math.sin(t * 3) * 3, Y(0.2) - t * 200], 20), 2.5, gold, r)
        petal(g, xx - 40, Y(0.2), 220, 52, -0.32, pink, r, { stroke: gold, strokeW: 2.5, alpha: 0.75 })
      })
    }
    for (let k = 0; k < 40; k++) blob(g, (k + 0.5) * (W / 40), Y(0.7 + Math.sin(k) * 0.01), 5, 5, 0, gold, r)
    band(g, 0.977, 6, gold, r)
    for (let k = 0; k < 40; k++) {
      const x = (k + 0.5) * (W / 40)
      brush(g, curve((t) => [x - 14 + 28 * t, Y(0.94) + Math.sin(t * Math.PI) * -4], 8), 5, grn, r)
    }
    band(g, 0.17, 4, gold, r)
  },

  bands(g, r) {
    const ch = '#2A2421'
    const rust = '#A8461F'
    const och = '#C99A3E'
    band(g, 0.972, 11, ch, r, { wobble: 4 })
    band(g, 0.9, 5, rust, r, { wobble: 3 })
    band(g, 0.73, 26, och, r, { wobble: 6, alpha: 0.88 })
    band(g, 0.665, 4, ch, r, { wobble: 3 })
    band(g, 0.49, 15, rust, r, { wobble: 5 })
    band(g, 0.31, 6, ch, r, { wobble: 3 })
    // drips running down from the wide band
    for (let k = 0; k < 11; k++) {
      const x = r() * W
      const len = 30 + r() * 80
      wrap(x, 30, (xx) => {
        const pts = curve((t) => [xx + Math.sin(t * 4) * 2, Y(0.73) + 8 + t * len], 18)
        brush(g, pts, 9, och, r)
        blob(g, xx, Y(0.73) + 10 + len, 5, 6, 0, och, r, 0.8)
      })
    }
    band(g, 0.06, 4, ch, r, { wobble: 1 })
  },

  kantha(g, r) {
    const ind = '#233D7B'
    const ter = '#B4583A'
    band(g, 0.976, 6, ind, r)
    const rows = [0.92, 0.84, 0.76, 0.68, 0.6, 0.52, 0.44, 0.36, 0.28]
    rows.forEach((v, i) => {
      const n = 46
      const off = i % 2 ? W / n / 2 : 0
      for (let k = 0; k < n; k++) {
        const x = off + k * (W / n)
        const yy = Y(v) + (r() - 0.5) * 4
        const a = (r() - 0.5) * 0.12
        wrap(x, 30, (xx) => {
          brush(g, curve((t) => [xx - 11 + 22 * t, yy + 22 * t * a], 6), 5, i % 3 === 1 ? ter : ind, r)
        })
      }
    })
    for (let k = 0; k < 24; k++) blob(g, (k + 0.5) * (W / 24), Y(0.2), 6, 6, 0, ter, r)
  },
}

const cache = new Map()
const canvases = new Map()

function paint(key) {
  if (canvases.has(key)) return canvases.get(key)
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  DESIGNS[key]?.(g, rng(key.length * 7919 + key.charCodeAt(0)))
  canvases.set(key, c)
  return c
}

/** Seamless CanvasTexture of a design (null for plain glaze). */
export function getPatternTexture(key) {
  if (!key || key === 'none' || !DESIGNS[key]) return null
  if (cache.has(key)) return cache.get(key)
  const t = new THREE.CanvasTexture(paint(key))
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.ClampToEdgeWrapping
  t.anisotropy = 8
  cache.set(key, t)
  return t
}

const previews = new Map()
/** Small swatch image of the main band, painted on a porcelain ground. */
export function getPatternPreview(key, ground = '#ECE6DA') {
  if (!DESIGNS[key]) return null
  const id = key + ground
  if (previews.has(id)) return previews.get(id)
  const src = paint(key)
  const c = document.createElement('canvas')
  c.width = 240
  c.height = 120
  const g = c.getContext('2d')
  g.fillStyle = ground
  g.fillRect(0, 0, 240, 120)
  g.drawImage(src, 0, Y(0.82), W * 0.36, H * 0.6, 0, 0, 240, 120)
  const url = c.toDataURL('image/png')
  previews.set(id, url)
  return url
}

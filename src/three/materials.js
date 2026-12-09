import * as THREE from 'three'
import { GLAZES } from '../data/glazes.js'

let speckleTex = null
let ringsTex = null

const rand = (() => {
  // deterministic so every visit renders the same clay
  let s = 1337
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
})()

/** Fine iron-speckle bump texture (glazes + clay body). */
export function getSpeckleTexture() {
  if (speckleTex) return speckleTex
  const size = 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#808080'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 14000; i++) {
    const v = (rand() * 255) | 0
    g.fillStyle = `rgba(${v},${v},${v},${0.15 + rand() * 0.45})`
    const s = 0.6 + rand() * 1.8
    g.beginPath()
    g.arc(rand() * size, rand() * size, s, 0, Math.PI * 2)
    g.fill()
  }
  speckleTex = new THREE.CanvasTexture(c)
  speckleTex.wrapS = speckleTex.wrapT = THREE.RepeatWrapping
  speckleTex.repeat.set(6, 3)
  speckleTex.anisotropy = 4
  return speckleTex
}

let freckleTex = null
/** Colour map with iron freckles — multiplied by the glaze colour. */
export function getFreckleTexture() {
  if (freckleTex) return freckleTex
  const size = 512
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, size, size)
  for (let i = 0; i < 900; i++) {
    const a = 0.25 + rand() * 0.6
    g.fillStyle = `rgba(${70 + rand() * 40},${40 + rand() * 25},${25 + rand() * 15},${a})`
    g.beginPath()
    g.arc(rand() * size, rand() * size, 0.5 + rand() * 1.6, 0, Math.PI * 2)
    g.fill()
  }
  freckleTex = new THREE.CanvasTexture(c)
  freckleTex.colorSpace = THREE.SRGBColorSpace
  freckleTex.wrapS = freckleTex.wrapT = THREE.RepeatWrapping
  freckleTex.repeat.set(6, 3)
  return freckleTex
}

/** Throwing rings — the horizontal ridges a potter's fingers leave on the wheel. */
export function getRingsTexture() {
  if (ringsTex) return ringsTex
  const w = 64
  const h = 1024
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  const img = g.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    const ring =
      Math.sin(y * 0.19) * 38 + Math.sin(y * 0.047 + 1.3) * 26 + Math.sin(y * 0.61) * 10
    for (let x = 0; x < w; x++) {
      const v = Math.max(0, Math.min(255, 128 + ring + (rand() - 0.5) * 40))
      const i = (y * w + x) * 4
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  ringsTex = new THREE.CanvasTexture(c)
  ringsTex.wrapS = ringsTex.wrapT = THREE.RepeatWrapping
  ringsTex.repeat.set(1, 1)
  return ringsTex
}

/** Create a physically based glaze material. */
export function makeGlazeMaterial(glazeKey = 'celadon', extra = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    side: THREE.DoubleSide,
    bumpMap: getSpeckleTexture(),
    clearcoatRoughness: 0.06,
    envMapIntensity: 1,
    ...extra,
  })
  applyGlaze(m, glazeKey)
  return m
}

/** Mutate a material in place to a glaze (used for live recolouring). */
export function applyGlaze(m, glazeKey) {
  const g = GLAZES[glazeKey] ?? GLAZES.celadon
  m.color.set(g.hex)
  m.roughness = g.roughness
  m.clearcoat = g.clearcoat
  m.bumpScale = 0.15 + g.speckle * 0.9
  m.map = g.speckle > 0 ? getFreckleTexture() : null
  m.sheen = g.clearcoat < 0.3 ? 0.4 : 0
  m.sheenRoughness = 0.8
  m.sheenColor = new THREE.Color(g.hex).offsetHSL(0, -0.1, 0.15)
  m.needsUpdate = true
  return m
}

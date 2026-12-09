import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildShape, fitGroup, disposeGroup, VIEW_ELEVATION } from './shapes.js'
import { makeGlazeMaterial } from './materials.js'

// One hidden WebGL renderer paints a studio "photo" of every product+glaze
// combination on demand. Results are cached as image URLs, so the catalogue
// grid costs zero live WebGL contexts.

const SIZE = 720
let ctx = null
const cache = new Map()
const listeners = new Map()
const queue = []
let pumping = false

function init() {
  if (ctx) return ctx
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(SIZE, SIZE, false)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.92
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture
  scene.environmentIntensity = 0.42

  const key = new THREE.DirectionalLight(0xfff3e6, 1.8)
  key.position.set(-3, 5, 4)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.2)
  rim.position.set(4, 2, -3)
  scene.add(rim)
  scene.add(new THREE.AmbientLight(0xffffff, 0.08))

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100)
  ctx = { renderer, scene, camera }
  return ctx
}

function render(shape, glaze, pattern) {
  const { renderer, scene, camera } = init()
  const mat = makeGlazeMaterial(glaze, {}, pattern)
  const group = fitGroup(buildShape(shape, mat), 2)
  group.rotation.y = -0.5
  scene.add(group)

  const elev = THREE.MathUtils.degToRad(VIEW_ELEVATION[shape] ?? 12)
  const dist = 5.6
  camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist)
  camera.lookAt(0, -0.05, 0)

  renderer.render(scene, camera)
  const url = renderer.domElement.toDataURL('image/webp', 0.92)

  scene.remove(group)
  disposeGroup(group)
  mat.dispose()
  return url
}

function pump() {
  if (!queue.length) {
    pumping = false
    return
  }
  pumping = true
  const id = queue.shift()
  if (!cache.has(id)) {
    const [shape, glaze, pattern] = id.split('|')
    try {
      cache.set(id, render(shape, glaze, pattern))
    } catch (e) {
      console.warn('thumbnail failed', id, e)
      cache.set(id, null)
    }
    listeners.get(id)?.forEach((fn) => fn(cache.get(id)))
    listeners.delete(id)
  }
  const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 16))
  idle(pump)
}

export function getThumb(shape, glaze, pattern = 'none') {
  return cache.get(`${shape}|${glaze}|${pattern}`)
}

export function requestThumb(shape, glaze, pattern = 'none', cb, priority = false) {
  const id = `${shape}|${glaze}|${pattern}`
  if (cache.has(id)) {
    cb(cache.get(id))
    return () => {}
  }
  if (!listeners.has(id)) listeners.set(id, new Set())
  listeners.get(id).add(cb)
  if (!queue.includes(id)) priority ? queue.unshift(id) : queue.push(id)
  if (!pumping) pump()
  return () => listeners.get(id)?.delete(cb)
}

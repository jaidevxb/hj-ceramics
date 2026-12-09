import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, ContactShadows, PerformanceMonitor } from '@react-three/drei'
import { motion, AnimatePresence, useScroll, useTransform, useMotionValueEvent, useInView } from 'framer-motion'
import * as THREE from 'three'
import { shell, PROFILES } from '../three/shapes.js'
import { getRingsTexture, getSpeckleTexture, enablePaint } from '../three/materials.js'
import { getPatternPreview, getPatternTexture } from '../three/patterns.js'
import { PATTERNS, PAINTED } from '../data/patterns.js'
import { useShop } from '../store.jsx'
import { SITE, formatPrice } from '../data/site.js'
import { PRODUCTS, priceFor } from '../data/products.js'
import { scrollToId, scrollToStory } from './scroll.js'

// ── timeline (0 → 1 over the pinned section) ─────────────────
const T = {
  heroOut: 0.075,
  drain: [0.085, 0.16],
  rise: [0.165, 0.28],
  bisque: [0.305, 0.39],
  glaze: [0.43, 0.52],
  kiln: [0.555, 0.7],
  paint: [0.745, 0.86],
  reveal: 0.895,
}

const clamp01 = (x) => Math.min(1, Math.max(0, x))
const range = (p, [a, b]) => clamp01((p - a) / (b - a))
const ease = (t) => t * t * (3 - 2 * t)
const easeOut = (t) => 1 - Math.pow(1 - t, 3)

const C = {
  celadon: new THREE.Color('#9CBBA6'),
  rawGlaze: new THREE.Color('#E4E6DE'),
  wetClay: new THREE.Color('#7E4129'),
  bisque: new THREE.Color('#E8D9C4'),
  ember: new THREE.Color('#FF5A1F'),
}

const PAPER = '#F6F2EB'
const HERO_CYCLE = 4.2 // seconds per showcased design
const BRUSH_SECONDS = 1.6 // one full sweep of the brush in the Brush stage
const HERO_DESIGNS = ['kolam', 'indigo', 'lotus', 'paisley', 'kantha', 'bands']
const SOOT = '#0E0B09'

// ── the vessel ───────────────────────────────────────────────
function Vessel({ progress, pattern, hero }) {
  const group = useRef()
  const glazeMesh = useRef()
  const spin = useRef({ angle: -0.6, speed: 0.25 })
  const { size } = useThree()

  const geo = useMemo(() => shell(PROFILES.vessel, 0.05, { res: 140, segments: 160 }), [])
  const HEIGHT = useMemo(() => {
    geo.computeBoundingBox()
    return geo.boundingBox.max.y
  }, [geo])

  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 100), [])

  const body = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: C.wetClay.clone(),
        roughness: 0.6,
        clearcoat: 0.3,
        clearcoatRoughness: 0.4,
        bumpMap: getRingsTexture(),
        bumpScale: 1.4,
        side: THREE.DoubleSide,
        emissive: C.ember.clone(),
        emissiveIntensity: 0,
      }),
    [],
  )
  const glaze = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: C.celadon.clone(),
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        bumpMap: getSpeckleTexture(),
        bumpScale: 0.12,
        side: THREE.DoubleSide,
        clippingPlanes: [plane],
        emissive: C.ember.clone(),
        emissiveIntensity: 0,
      }),
    [plane],
  )
  useEffect(() => {
    enablePaint(glaze)
  }, [glaze])
  // hero showcase: each design is brushed on, held, then wiped for the next
  const heroClock = useRef({ key: null, start: 0 })
  const smoothReveal = useRef(1)
  const brushClock = useRef({ active: false, key: null, start: 0 })

  useFrame((state, dt) => {
    const p = progress.get()
    const g = group.current
    if (!g) return

    // responsive framing
    const aspect = size.width / size.height
    const mobile = aspect < 0.8
    const base = mobile ? 0.74 : aspect < 1.2 ? 0.88 : 1
    // hero: vessel sits beside the headline, then glides to centre stage
    const heroK = 1 - ease(clamp01(p / 0.1))
    const vw = state.viewport.getCurrentViewport(state.camera, [0, 0, 0]).width
    g.position.x = mobile ? 0 : heroK * vw * 0.22
    // desktop hero: sit the vessel slightly lower/smaller inside the maker's
    // ring so the ring's top lettering stays clear of the neck
    const yShift = mobile ? 0.38 - heroK * 0.62 : -0.04 * heroK
    const heroFit = mobile ? 1 : 1 - 0.06 * heroK

    // ── form: lump on the wheel → rising walls
    const squash = ease(range(p, T.drain))
    const rise = easeOut(range(p, T.rise))
    const lump = squash * (1 - rise)
    const sy = 1 - 0.66 * lump
    const sxz = 1 + 0.32 * lump

    // final reveal: gentle push in
    const reveal = ease(clamp01((p - T.reveal) / 0.1))
    const s = base * (1 + reveal * 0.06) * heroFit
    g.scale.set(sxz * s, sy * s, sxz * s)
    const baseY = -0.98 * s + yShift
    g.position.y = baseY

    // ── spin: lazy turntable, fast on the wheel
    const onWheel = clamp01(range(p, [0.13, 0.165]) - range(p, [0.27, 0.305]))
    // the banding wheel turns steadily while the brush works
    const banding = clamp01(range(p, [0.72, 0.745]) - range(p, [0.875, 0.9]))
    const targetSpeed = 0.28 + onWheel * 5.2 + banding * 0.9
    spin.current.speed += (targetSpeed - spin.current.speed) * Math.min(1, dt * 3)
    spin.current.angle += spin.current.speed * dt
    g.rotation.y = spin.current.angle
    // pointer parallax
    g.rotation.x += (state.pointer.y * 0.08 - g.rotation.x) * 0.05
    g.rotation.z += (-state.pointer.x * 0.05 - g.rotation.z) * 0.05

    // ── clay body: wet clay → bisque
    const b = ease(range(p, T.bisque))
    body.color.copy(C.wetClay).lerp(C.bisque, b)
    body.roughness = 0.55 + b * 0.4
    body.clearcoat = 0.35 * (1 - b)
    body.bumpScale = 1.4 - b * 0.9

    // ── glaze coverage
    const drained = ease(range(p, T.drain))
    const dipped = ease(range(p, T.glaze))
    const fill = p < T.bisque[0] ? 1 - drained : dipped
    const worldH = HEIGHT * sy * s
    plane.constant = fill >= 0.999 ? 100 : baseY + fill * worldH * 1.01
    if (glazeMesh.current) glazeMesh.current.visible = fill > 0.002

    // ── glaze: raw & chalky until the kiln melts it to glass
    const kilnT = range(p, T.kiln)
    const fired = p < T.bisque[0] ? 1 : ease(clamp01((kilnT - 0.35) / 0.55))
    glaze.color.copy(C.rawGlaze).lerp(C.celadon, fired)
    glaze.roughness = 0.9 - fired * 0.74
    glaze.clearcoat = fired
    glaze.bumpScale = 0.9 - fired * 0.78

    // under a full coat of glaze the body takes the glaze colour (hides the bare
    // clay that would otherwise peek through the neck opening)
    const coat = clamp01((fill - 0.92) / 0.08)
    if (coat > 0) {
      body.color.lerp(glaze.color, coat)
      body.roughness += (glaze.roughness - body.roughness) * coat
      body.clearcoat += (glaze.clearcoat - body.clearcoat) * coat
      body.bumpScale *= 1 - coat * 0.9
    }

    // ── kiln heat
    const heat = Math.pow(Math.sin(Math.PI * kilnT), 1.4)
    const flicker = 1 + Math.sin(state.clock.elapsedTime * 13) * 0.05 + Math.sin(state.clock.elapsedTime * 7.3) * 0.05
    body.emissiveIntensity = heat * 1.2 * flicker
    glaze.emissiveIntensity = heat * 1.5 * flicker
    state.scene.environmentIntensity = 1 - heat * 0.75

    // ── overglaze painting
    const u = glaze.userData.paint
    if (u) {
      const now = state.clock.elapsedTime
      if (p < T.drain[1]) {
        // hero: showcase designs; the paint drains away with the glaze on scroll
        if (heroClock.current.key !== hero) heroClock.current = { key: hero, start: now }
        const t = now - heroClock.current.start
        let r = t < 1.1 ? ease(t / 1.1) : t > HERO_CYCLE - 0.9 ? 1 - ease((t - (HERO_CYCLE - 0.9)) / 0.9) : 1
        if (p > 0.004) r = 1 // once scrolling starts, hold the full design
        smoothReveal.current += (r - smoothReveal.current) * Math.min(1, dt * 10)
        u.paintMap.value = getPatternTexture(hero)
        u.paintOpacity.value = 1
        u.paintReveal.value = smoothReveal.current >= 0.999 ? 1 : smoothReveal.current
      } else if (p > T.paint[0]) {
        // story: on arriving at the Brush stage — and every time a new design
        // is picked — the brush sweeps once around the piece, on its own clock,
        // so the full design is always visible while the picker is on screen
        const b = brushClock.current
        if (!b.active || b.key !== pattern) brushClock.current = { active: true, key: pattern, start: now }
        const t = (now - brushClock.current.start) / BRUSH_SECONDS
        u.paintMap.value = getPatternTexture(pattern)
        u.paintOpacity.value = 1
        u.paintReveal.value = t >= 1 ? 1 : ease(t) * 0.999
      } else {
        brushClock.current.active = false
        u.paintOpacity.value = 0
      }
    }
  })

  return (
    <group ref={group}>
      <mesh geometry={geo} material={body} castShadow receiveShadow />
      <mesh ref={glazeMesh} geometry={geo} material={glaze} scale={[1.012, 1.004, 1.012]} />
    </group>
  )
}

function Embers({ progress, count = 280 }) {
  const ref = useRef()
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 0.6 + Math.random() * 1.8
      positions[i * 3] = Math.cos(a) * r
      positions[i * 3 + 1] = -1.2 + Math.random() * 3
      positions[i * 3 + 2] = Math.sin(a) * r * 0.6
      speeds[i] = 0.2 + Math.random() * 0.8
    }
    return { positions, speeds }
  }, [count])

  useFrame((state, dt) => {
    const p = progress.get()
    const heat = Math.sin(Math.PI * range(p, T.kiln))
    const pts = ref.current
    if (!pts) return
    pts.material.opacity = heat
    pts.visible = heat > 0.01
    if (!pts.visible) return
    const arr = pts.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * dt * 0.9
      arr[i * 3] += Math.sin(state.clock.elapsedTime * 2 + i) * dt * 0.08
      if (arr[i * 3 + 1] > 1.9) arr[i * 3 + 1] = -1.2
    }
    pts.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#FF7A30" size={0.035} sizeAttenuation transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

function KilnLights({ progress }) {
  const a = useRef()
  const b = useRef()
  useFrame((state) => {
    const heat = Math.sin(Math.PI * range(progress.get(), T.kiln))
    const f = 1 + Math.sin(state.clock.elapsedTime * 11) * 0.08
    if (a.current) a.current.intensity = heat * 40 * f
    if (b.current) b.current.intensity = heat * 26 * f
  })
  return (
    <>
      <pointLight ref={a} position={[0, -1.4, 1.4]} color="#FF6A2B" intensity={0} distance={7} />
      <pointLight ref={b} position={[-1.8, 0.4, -1.2]} color="#FF3D10" intensity={0} distance={7} />
    </>
  )
}

function CameraRig({ progress }) {
  useFrame((state) => {
    const p = progress.get()
    const reveal = ease(clamp01((p - T.reveal) / 0.1))
    const hero = 1 - ease(clamp01(p / T.heroOut))
    state.camera.position.z = 6 - reveal * 0.3 + hero * 0.2
    state.camera.position.y = 0.35 + hero * 0.15
    state.camera.lookAt(0, -0.05, 0)
  })
  return null
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[8, 3, 1]} rotation-x={Math.PI / 2.4} />
      <Lightformer form="rect" intensity={2.2} position={[-4, 1, 1]} scale={[1, 6, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={1.6} position={[4, 1, 2]} scale={[1.2, 6, 1]} rotation-y={-Math.PI / 2} />
      <Lightformer form="ring" intensity={1.2} color="#ffe9d6" position={[2, 2, -4]} scale={2} />
      <Lightformer form="rect" intensity={0.6} color="#d9e6ff" position={[0, -2, 4]} scale={[6, 1, 1]} />
    </Environment>
  )
}

function Scene({ progress, pattern, hero }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-3, 5, 4]} intensity={1.6} color="#fff2e4" />
      <directionalLight position={[4, 2, -3]} intensity={0.8} color="#dfe8ff" />
      <Studio />
      <KilnLights progress={progress} />
      <Vessel progress={progress} pattern={pattern} hero={hero} />
      <Embers progress={progress} />
      <ContactShadows position={[0, -1.0, 0]} opacity={0.42} scale={6} blur={2.6} far={2.2} resolution={256} color="#2a1a10" />
      <CameraRig progress={progress} />
    </>
  )
}

// ── overlay copy ─────────────────────────────────────────────
function Beat({ progress, from, to, align = 'left', dark = false, children }) {
  const fade = 0.025
  const last = to >= 1
  const keys = last ? [from, from + fade, 1] : [from, from + fade, to - fade, to]
  const pick = (a) => (last ? a.slice(0, 3) : a)
  const opacity = useTransform(progress, keys, pick([0, 1, 1, 0]))
  const y = useTransform(progress, keys, pick([60, 0, 0, -60]))
  const filter = useTransform(progress, keys, pick(['blur(12px)', 'blur(0px)', 'blur(0px)', 'blur(12px)']))
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? 'auto' : 'none'))
  return (
    <motion.div
      style={{ opacity, y, filter, pointerEvents }}
      className={`absolute inset-x-4 bottom-6 z-20 rounded-3xl p-5 backdrop-blur-md md:inset-x-auto md:bottom-auto md:top-1/2 md:w-[min(30vw,26rem)] md:-translate-y-1/2 md:rounded-none md:bg-transparent md:p-0 md:backdrop-blur-none ${
        align === 'left' ? 'md:left-[6vw]' : 'md:right-[6vw]'
      } ${dark ? 'bg-soot/55 text-paper' : 'bg-paper/70 text-ink'}`}
    >
      {children}
    </motion.div>
  )
}

const STAGES = ['Earth', 'Wheel', 'Bisque', 'Glaze', 'Fire', 'Brush', 'Vessel']
const STAGE_AT = [0.085, 0.165, 0.3, 0.41, 0.555, 0.72, 0.89]

export default function Journey() {
  const ref = useRef(null)
  const { scrollYProgress: progress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const inView = useInView(ref, { margin: '200px 0px' })
  const [stage, setStage] = useState(-1)
  const [dark, setDark] = useState(false)
  const { pattern, setPattern } = useShop()
  // the story always paints something — default to Kolam until a design is chosen
  const storyPattern = pattern === 'none' ? 'kolam' : pattern
  const [heroIdx, setHeroIdx] = useState(0)
  const [atTop, setAtTop] = useState(true)
  const [dpr, setDpr] = useState(1.5)
  useEffect(() => {
    if (!atTop) return
    const id = setInterval(() => setHeroIdx((i) => (i + 1) % HERO_DESIGNS.length), HERO_CYCLE * 1000)
    return () => clearInterval(id)
  }, [atTop])
  const heroDesign = HERO_DESIGNS[heroIdx]

  useMotionValueEvent(progress, 'change', (p) => {
    let s = -1
    STAGE_AT.forEach((at, i) => p >= at && (s = i))
    setStage(s)
    setAtTop(p < 0.004)
    setDark(p > 0.545 && p < 0.71)
  })

  const bg = useTransform(
    progress,
    [0, 0.13, 0.215, 0.33, 0.41, 0.53, 0.57, 0.69, 0.73, 0.76, 0.86, 0.9],
    [PAPER, PAPER, '#EEE3D5', '#EEE3D5', PAPER, PAPER, SOOT, SOOT, PAPER, '#F2E9DC', '#F2E9DC', PAPER],
  )
  const heroOpacity = useTransform(progress, [0, T.heroOut], [1, 0])
  const heroY = useTransform(progress, [0, T.heroOut], [0, -80])
  const heroEvents = useTransform(heroOpacity, (o) => (o > 0.3 ? 'auto' : 'none'))
  const cueOpacity = useTransform(progress, [0, 0.03], [1, 0])
  const temp = useTransform(progress, [0.56, 0.64], [24, 1280], { clamp: true })
  const tempText = useTransform(temp, (t) => Math.round(t).toLocaleString('en-IN'))
  const glow = useTransform(progress, [0.555, 0.63, 0.7], [0, 1, 0])
  const railColor = dark ? 'text-paper' : 'text-ink'

  const vessel = PRODUCTS.find((p) => p.id === 'kiln-vessel')

  return (
    <section ref={ref} id="story" className="relative h-[880vh]">
      <motion.div style={{ backgroundColor: bg }} data-nav-theme={dark ? 'dark' : 'light'} className="sticky top-0 h-svh w-full overflow-hidden">
        {/* ember vignette */}
        <motion.div
          style={{ opacity: glow }}
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_75%,rgba(255,90,31,0.38),transparent_60%)]"
        />

        {/* hero typography — left column, vessel stands beside it */}
        <motion.div
          style={{ opacity: heroOpacity, y: heroY, pointerEvents: heroEvents }}
          className="absolute inset-0 z-20 flex flex-col justify-start px-6 pt-28 md:justify-center md:px-[6vw] md:pt-0"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="eyebrow mb-6 text-stone"
          >
            {SITE.brand} — Est. {SITE.established}
          </motion.p>
          <h1 className="font-display text-[clamp(3.4rem,7.4vw,9.5rem)] leading-[0.9] tracking-[-0.02em] text-ink">
            <SplitLine delay={1.7} className="block">Born of earth.</SplitLine>
            <SplitLine delay={1.85} className="block italic text-clay">
              Finished by fire.
            </SplitLine>
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.15, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-md"
          >
            <p className="hidden text-[15px] leading-relaxed text-ink/65 md:block">
              Hand-thrown kitchen and household ceramics, fired twice to 1280°C in our family kiln. Made to be used every single day.
            </p>
            <div className="mt-7 hidden gap-3 md:flex">
              <button data-cursor="Shop" onClick={() => scrollToId('collection')} className="rounded-full bg-ink px-6 py-3 text-sm text-paper transition hover:bg-clay">
                Shop the collection
              </button>
              <button data-cursor="Watch" onClick={() => scrollToStory(0.2)} className="rounded-full border border-ink/20 px-6 py-3 text-sm transition hover:border-ink">
                See how it’s made
              </button>
            </div>
          </motion.div>
        </motion.div>

        {/* hero backdrop: porcelain disc + slowly turning maker's ring behind the vessel */}
        <motion.div
          style={{ opacity: heroOpacity }}
          className="pointer-events-none absolute left-1/2 top-[56%] z-0 aspect-square w-[88vw] -translate-x-1/2 -translate-y-1/2 md:left-[72%] md:top-1/2 md:w-[min(40vw,72vh)]"
        >
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1.5, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-[9%] rounded-full bg-[radial-gradient(circle_at_50%_40%,#FFFFFF_0%,#ECE5D9_55%,#E4D9C8_100%)] shadow-[inset_0_-30px_60px_-30px_rgba(180,88,58,0.18)]"
          />
          <motion.svg
            viewBox="0 0 200 200"
            className="absolute inset-0 h-full w-full text-ink/45"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 60, ease: 'linear' }}
          >
            <defs>
              <path id="hero-ring" d="M100 100m-92 0a92 92 0 1 1 184 0a92 92 0 1 1 -184 0" />
            </defs>
            <text fontSize="5.6" letterSpacing="2.4" fill="currentColor" style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
              <textPath href="#hero-ring" textLength="574" lengthAdjust="spacing">
                HAND-THROWN · FIRED TWICE · HAND-PAINTED · COIMBATORE · SINCE {SITE.established} ·
              </textPath>
            </text>
          </motion.svg>
        </motion.div>

        <motion.div
          style={{ opacity: heroOpacity }}
          className="pointer-events-none absolute bottom-[9%] left-[72%] z-20 hidden -translate-x-1/2 md:block"
        >
          <div className="flex items-center gap-3 rounded-full border border-ink/10 bg-paper/70 py-2 pl-2 pr-4 backdrop-blur">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={heroDesign}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-3"
              >
                <span className="block h-6 w-12 rounded-full bg-cover bg-center ring-1 ring-ink/10" style={{ backgroundImage: `url(${getPatternPreview(heroDesign)})` }} />
                <span className="text-xs">
                  <span className="text-ink/50">Hand-painted · </span>
                  {PATTERNS[heroDesign].name}
                </span>
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* the 3D vessel */}
        <div className="absolute inset-0 z-10">
          <Canvas
            frameloop={inView ? 'always' : 'never'}
            dpr={dpr}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            camera={{ position: [0, 0.5, 6.2], fov: 30 }}
            onCreated={({ gl }) => {
              gl.localClippingEnabled = true
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1.05
            }}
          >
            {/* adaptive resolution: drops pixel ratio on slower machines, raises it on fast ones */}
            <PerformanceMonitor onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} onDecline={() => setDpr(1)} flipflops={3} onFallback={() => setDpr(1)} />
            <Scene progress={progress} pattern={storyPattern} hero={heroDesign} />
          </Canvas>
        </div>

        {/* scroll cue */}
        <motion.div style={{ opacity: cueOpacity }} className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 text-center md:bottom-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.4 }}
            className="flex flex-col items-center gap-3"
          >
            <span className="eyebrow whitespace-nowrap text-stone">Scroll to fire the kiln</span>
            <span className="relative block h-12 w-px overflow-hidden bg-ink/15">
              <motion.span
                className="absolute inset-x-0 top-0 h-1/2 bg-ink"
                animate={{ y: ['-100%', '200%'] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              />
            </span>
          </motion.div>
        </motion.div>

        {/* stage rail */}
        <div className={`absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 transition-colors duration-700 lg:flex ${railColor}`}>
          {STAGES.map((s, i) => (
            <div key={s} className="flex items-center justify-end gap-3">
              <span className={`eyebrow transition-all duration-500 ${stage === i ? 'opacity-100' : 'translate-x-2 opacity-0'}`}>{s}</span>
              <span className={`block h-px transition-all duration-500 ${stage === i ? 'w-8 bg-current' : 'w-3 bg-current opacity-30'}`} />
            </div>
          ))}
        </div>

        {/* beats */}
        <Beat progress={progress} from={0.125} to={0.285} align="left">
          <p className="eyebrow mb-5 text-clay">I — Earth &amp; Wheel</p>
          <h2 className="font-display text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[0.95]">
            Every piece begins as a fistful of <em>river clay.</em>
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink/70">
            Wedged by hand to push out the air, centred on a wheel turning at 120 rpm. The walls rise in three slow pulls — ninety
            seconds of absolute focus.
          </p>
        </Beat>

        <Beat progress={progress} from={0.29} to={0.415} align="right">
          <p className="eyebrow mb-5 text-clay">II — Bisque</p>
          <h2 className="font-display text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[0.95]">
            Dried for a week. <em>Fired once at 900°C.</em>
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink/70">
            The first firing drives out every trace of water. Soft clay becomes porous bisque — hard as stone, and thirsty for glaze.
          </p>
        </Beat>

        <Beat progress={progress} from={0.415} to={0.545} align="left">
          <p className="eyebrow mb-5 text-clay">III — Glaze</p>
          <h2 className="font-display text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[0.95]">
            Dipped by hand. <em>Never sprayed.</em>
          </h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink/70">
            Held by the foot and dipped once in glaze we mix ourselves from mineral oxides. Raw, it looks like chalk. The colour is still
            hiding.
          </p>
        </Beat>

        <Beat progress={progress} from={0.555} to={0.705} align="right" dark>
          <p className="eyebrow mb-5 text-ember">IV — Fire</p>
          <div className="font-display text-[clamp(4.5rem,9vw,9rem)] leading-none tracking-tight">
            <motion.span>{tempText}</motion.span>
            <span className="text-ember">°C</span>
          </div>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-paper/70">
            Twelve hours in the kiln. The glaze melts into glass and fuses to the body forever. The flame decides the final colour — we only
            get to ask.
          </p>
        </Beat>

        <Beat progress={progress} from={0.72} to={0.875} align="right">
          <p className="eyebrow mb-5 text-clay">V — Brush</p>
          <h2 className="font-display text-[clamp(2rem,4.4vw,4.4rem)] leading-[0.95]">
            Then, by hand. <em>One brush, one breath.</em>
          </h2>
          <p className="mt-5 hidden max-w-sm text-[15px] leading-relaxed text-ink/70 md:block">
            Overglaze colours painted freehand with a squirrel-hair brush, then fixed in a third, gentler firing at 800°C. Pick a design —
            we’ll paint the whole shop with it.
          </p>
          <PatternPicker value={storyPattern} onChange={setPattern} />
        </Beat>

        <Beat progress={progress} from={0.89} to={1} align="left">
          <p className="eyebrow mb-5 text-clay">
            {vessel.badge} · Celadon · {PATTERNS[storyPattern].name}
          </p>
          <h2 className="font-display text-[clamp(3rem,5.6vw,5.8rem)] leading-[0.92]">{vessel.name}</h2>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink/70">{vessel.blurb}</p>
          <p className="mt-6 font-display text-3xl">From {formatPrice(priceFor(vessel, 0, 'celadon', storyPattern))}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button data-cursor="Shop" onClick={() => scrollToId('collection')} className="rounded-full bg-ink px-6 py-3 text-sm text-paper transition hover:bg-clay">
              Shop it painted
            </button>
            <button data-cursor="Play" onClick={() => scrollToId('glazes')} className="rounded-full border border-ink/20 px-6 py-3 text-sm transition hover:border-ink">
              Explore glazes
            </button>
          </div>
        </Beat>
      </motion.div>
    </section>
  )
}

function SplitLine({ children, delay = 0, className = '' }) {
  return (
    <span className={`overflow-hidden pb-[0.08em] ${className}`}>
      <motion.span
        className="inline-block"
        initial={{ y: '110%', rotate: 3 }}
        animate={{ y: '0%', rotate: 0 }}
        transition={{ delay, duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  )
}

function PatternPicker({ value, onChange }) {
  return (
    <div className="mt-6">
      <div className="grid grid-cols-3 gap-2">
        {PAINTED.map((p) => {
          const active = p.key === value
          return (
            <button
              key={p.key}
              onClick={() => onChange(p.key)}
              data-cursor={active ? null : 'Paint'}
              className={`group overflow-hidden rounded-xl border text-left transition ${active ? 'border-ink' : 'border-ink/10 hover:border-ink/40'}`}
            >
              <span
                className="block h-10 w-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110 md:h-12"
                style={{ backgroundImage: `url(${getPatternPreview(p.key)})` }}
              />
              <span className={`block px-2 py-1.5 text-[11px] leading-tight ${active ? 'bg-ink text-paper' : 'bg-paper/70'}`}>{p.name}</span>
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-ink/50">
        {PATTERNS[value].origin} · +{formatPrice(PATTERNS[value].premium)} per piece
      </p>
    </div>
  )
}

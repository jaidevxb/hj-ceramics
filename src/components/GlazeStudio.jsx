import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import * as THREE from 'three'
import { GLAZE_LIST, GLAZES } from '../data/glazes.js'
import { buildShape } from '../three/shapes.js'
import { makeGlazeMaterial, getFreckleTexture, setPattern as paintMaterial } from '../three/materials.js'
import { PATTERNS } from '../data/patterns.js'
import PatternChips from './PatternChips.jsx'
import { StudioLights } from './Stage3D.jsx'
import { useShop } from '../store.jsx'
import { scrollToId } from './scroll.js'

function Trio({ glaze, pattern }) {
  const mat = useMemo(() => makeGlazeMaterial(glaze), []) // eslint-disable-line react-hooks/exhaustive-deps
  const target = useRef({ color: new THREE.Color(), rough: 0.2, coat: 1 })

  const scene = useMemo(() => {
    const root = new THREE.Group()
    const plate = buildShape('plate', mat)
    root.add(plate)
    const bowl = buildShape('bowl', mat)
    bowl.scale.setScalar(0.66)
    bowl.position.set(0, 0.085, 0)
    root.add(bowl)
    const mug = buildShape('mug', mat)
    mug.scale.setScalar(0.78)
    mug.position.set(1.6, 0.03, -0.45)
    mug.rotation.y = 2.4
    root.add(mug)
    const cup = buildShape('budvase', mat)
    cup.scale.setScalar(0.9)
    cup.position.set(-1.5, 0.03, -0.75)
    root.add(cup)
    root.position.set(0, -0.45, 0)
    root.scale.setScalar(0.88)
    return root
  }, [mat])

  useEffect(() => {
    const g = GLAZES[glaze]
    target.current.color.set(g.hex)
    target.current.rough = g.roughness
    target.current.coat = g.clearcoat
    mat.map = g.speckle > 0 ? getFreckleTexture() : null
    mat.bumpScale = 0.15 + g.speckle * 0.9
    mat.needsUpdate = true
  }, [glaze, mat])

  useEffect(() => {
    paintMaterial(mat, pattern)
  }, [pattern, mat])

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 3.5)
    mat.color.lerp(target.current.color, k)
    mat.roughness += (target.current.rough - mat.roughness) * k
    mat.clearcoat += (target.current.coat - mat.clearcoat) * k
  })

  return <primitive object={scene} />
}

const mix = (a, b, t) => {
  const c = new THREE.Color(a).lerp(new THREE.Color(b), t)
  return `#${c.getHexString()}`
}

export default function GlazeStudio() {
  const [glaze, setGlaze] = useState('celadon')
  const { setGlazeFilter, pattern, setPattern } = useShop()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '200px 0px' })
  const g = GLAZES[glaze]

  const shop = () => {
    setGlazeFilter(glaze)
    scrollToId('collection')
  }

  return (
    <motion.section
      id="glazes"
      ref={ref}
      animate={{ backgroundColor: mix('#ECE5D9', g.hex, glaze === 'tenmoku' || glaze === 'cobalt' ? 0.1 : 0.22) }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden px-6 py-24 md:px-[6vw] md:py-32"
    >
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-5 text-stone">The Glaze Studio</p>
          <h2 className="max-w-[12ch] font-display text-[clamp(2.8rem,5.4vw,5.6rem)] leading-[0.92]">
            Glaze it. <em>Paint it.</em>
          </h2>
        </div>
        <p className="max-w-sm text-[15px] leading-relaxed text-ink/65">
          Pick a glaze, then a hand-painted design, and watch the whole table change. Drag to turn it in your hands. Whatever you choose here follows you into the shop.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-paper/50 md:aspect-[4/3]" data-cursor="Drag">
          <Canvas
            frameloop={inView ? 'always' : 'never'}
            dpr={[1, 1.75]}
            camera={{ position: [0, 2.3, 5.8], fov: 30 }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping
            }}
          >
            <StudioLights />
            <Trio glaze={glaze} pattern={pattern} />
            {/* pieces never move (the camera orbits), so the shadow is baked once */}
            <ContactShadows frames={1} position={[0, -0.5, 0]} opacity={0.38} scale={8} blur={2.4} far={2} resolution={512} color="#2a1a10" />
            <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.6} minPolarAngle={0.6} maxPolarAngle={1.35} target={[0, -0.1, 0]} />
          </Canvas>
          <div className="pointer-events-none absolute bottom-5 left-6 flex items-center gap-3">
            <span className="h-3 w-3 rounded-full" style={{ background: g.hex }} />
            <AnimatePresence mode="wait">
              <motion.span key={glaze} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="eyebrow">
                {g.name}
                {pattern !== 'none' && ` · ${PATTERNS[pattern].name}`}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="border-t border-ink/10">
            {GLAZE_LIST.map((x) => {
              const active = x.key === glaze
              return (
                <button
                  key={x.key}
                  onClick={() => setGlaze(x.key)}
                  className="group block w-full border-b border-ink/10 py-5 text-left"
                  data-cursor={active ? null : 'Glaze'}
                >
                  <div className="flex items-center gap-5">
                    <motion.span
                      animate={{ scale: active ? 1 : 0.7 }}
                      className="h-9 w-9 shrink-0 rounded-full ring-1 ring-ink/10"
                      style={{ background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,${x.clearcoat * 0.7}), transparent 42%), ${x.hex}` }}
                    />
                    <span className={`font-display text-3xl transition-all duration-500 md:text-4xl ${active ? '' : 'text-ink/45 group-hover:translate-x-2 group-hover:text-ink'}`}>
                      {x.name}
                    </span>
                    <span className="ml-auto hidden text-xs text-ink/45 sm:block">{x.note}</span>
                  </div>
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-md pt-4 pl-14 text-[15px] leading-relaxed text-ink/65">{x.story}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              )
            })}
          </div>
          <div className="mt-8">
            <div className="mb-3 flex items-baseline justify-between">
              <p className="eyebrow text-ink/50">Hand-painted by us</p>
              <p className="text-xs text-ink/45">{PATTERNS[pattern].premium > 0 ? `+₹${PATTERNS[pattern].premium.toLocaleString('en-IN')} per piece` : 'Optional'}</p>
            </div>
            <PatternChips value={pattern} onChange={setPattern} size="sm" layoutId="studio-pattern" />
          </div>
          <button
            onClick={shop}
            data-cursor="Shop"
            className="group mt-8 flex items-center justify-between rounded-full bg-ink px-7 py-4 text-sm text-paper transition hover:bg-clay"
          >
            <span>
              Shop everything in {g.name}
              {pattern !== 'none' && ` · ${PATTERNS[pattern].name}`}
            </span>
            <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </div>
    </motion.section>
  )
}

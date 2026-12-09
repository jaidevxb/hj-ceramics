import { useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls, Float } from '@react-three/drei'
import { motion, AnimatePresence, animate, useMotionValue, useTransform } from 'framer-motion'
import * as THREE from 'three'
import { GLAZES } from '../data/glazes.js'
import { priceFor } from '../data/products.js'
import { formatPrice } from '../data/site.js'
import { buildShape, fitGroup, disposeGroup } from '../three/shapes.js'
import { makeGlazeMaterial, applyGlaze, setPattern as paintMaterial } from '../three/materials.js'
import { PATTERNS } from '../data/patterns.js'
import PatternChips from './PatternChips.jsx'
import { useShop } from '../store.jsx'
import { StudioLights } from './Stage3D.jsx'
import { lockScroll } from './scroll.js'

function Model({ shape, glaze, pattern }) {
  const mat = useMemo(() => makeGlazeMaterial(glaze), []) // eslint-disable-line react-hooks/exhaustive-deps
  const obj = useMemo(() => fitGroup(buildShape(shape, mat), 1.75), [shape, mat])
  useEffect(() => () => disposeGroup(obj), [obj])
  useEffect(() => {
    applyGlaze(mat, glaze)
  }, [glaze, mat])
  useEffect(() => {
    paintMaterial(mat, pattern)
  }, [pattern, mat])
  return (
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.3}>
      <primitive object={obj} />
    </Float>
  )
}

function AnimatedPrice({ value }) {
  const mv = useMotionValue(value)
  const text = useTransform(mv, (v) => formatPrice(v))
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] })
    return c.stop
  }, [value, mv])
  return <motion.span className="tabular-nums">{text}</motion.span>
}

function Panel({ product, initialGlaze, initialPattern = 'none', onClose }) {
  const { add } = useShop()
  const [glaze, setGlaze] = useState(initialGlaze)
  const [pattern, setPattern] = useState(initialPattern)
  const [opt, setOpt] = useState(0)
  const [qty, setQty] = useState(1)
  const unit = priceFor(product, opt, glaze, pattern)
  const o = product.options.list[opt]
  const perPiece = product.options.kind === 'set' && o.qty > 1 ? unit / o.qty : null

  const addToBag = () => {
    add({ productId: product.id, name: product.name, shape: product.shape, glaze, pattern, optionIndex: opt, optionLabel: o.label, unitPrice: unit, qty })
    onClose()
  }

  return (
    <motion.div
      initial={{ y: '6%', opacity: 0, scale: 0.98 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: '4%', opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="relative grid max-h-[92svh] w-full grid-rows-[auto_minmax(0,1fr)] md:grid-rows-none max-w-6xl overflow-hidden rounded-t-[2rem] bg-paper md:grid-cols-[1.15fr_1fr] md:rounded-[2rem]"
    >
      <div className="relative h-[42svh] bg-bone md:h-auto md:min-h-[640px]" data-cursor="Drag">
        <motion.div
          key={glaze}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0"
          style={{ background: `radial-gradient(circle at 50% 55%, ${GLAZES[glaze].hex}40, transparent 60%)` }}
        />
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.3, 6], fov: 30 }} gl={{ antialias: true, alpha: true }} onCreated={({ gl }) => (gl.toneMapping = THREE.ACESFilmicToneMapping)}>
          <StudioLights />
          <Model shape={product.shape} glaze={glaze} pattern={pattern} />
          <ContactShadows position={[0, -1.0, 0]} opacity={0.35} scale={6} blur={2.6} far={2.5} resolution={256} color="#2a1a10" />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={1.2} minPolarAngle={0.5} maxPolarAngle={1.6} />
        </Canvas>
        <p className="eyebrow pointer-events-none absolute bottom-5 left-6 text-ink/45">Drag to rotate</p>
      </div>

      <div data-lenis-prevent className="overflow-y-auto p-7 md:p-10">
        <p className="eyebrow text-stone">
          {product.category} · {product.type}
        </p>
        <h3 className="mt-3 font-display text-5xl leading-[0.95] md:text-6xl">{product.name}</h3>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">{product.blurb}</p>

        <div className="mt-6 flex items-baseline gap-3">
          <span className="font-display text-4xl">
            <AnimatedPrice value={unit * qty} />
          </span>
          {perPiece && <span className="text-xs text-ink/45">{formatPrice(perPiece)} per piece</span>}
          {o.discount > 0 && <span className="rounded-full bg-celadon/40 px-2 py-0.5 text-[11px]">Save {Math.round(o.discount * 100)}%</span>}
        </div>

        <div className="mt-8">
          <div className="mb-3 flex justify-between text-xs">
            <span className="eyebrow text-ink/45">Glaze</span>
            <span>
              {GLAZES[glaze].name}
              {GLAZES[glaze].premium > 0 && <span className="text-ink/45"> · +{formatPrice(GLAZES[glaze].premium)}</span>}
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {product.glazes.map((k) => (
              <button
                key={k}
                onClick={() => setGlaze(k)}
                aria-label={GLAZES[k].name}
                className={`h-10 w-10 rounded-full ring-offset-[3px] ring-offset-paper transition ${k === glaze ? 'ring-1 ring-ink' : 'hover:scale-110'}`}
                style={{ background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,${GLAZES[k].clearcoat * 0.6}), transparent 42%), ${GLAZES[k].hex}` }}
              />
            ))}
          </div>
        </div>

        <div className="mt-7">
          <div className="mb-3 flex justify-between text-xs">
            <span className="eyebrow text-ink/45">Hand-painted</span>
            <span>
              {PATTERNS[pattern].name}
              {PATTERNS[pattern].premium > 0 && <span className="text-ink/45"> · +{formatPrice(PATTERNS[pattern].premium)} per piece</span>}
            </span>
          </div>
          <PatternChips value={pattern} onChange={setPattern} size="sm" layoutId="qv-pattern" />
        </div>

        <div className="mt-7">
          <p className="eyebrow mb-3 text-ink/45">{product.options.kind === 'size' ? 'Size' : 'Quantity'}</p>
          <div className="flex flex-wrap gap-2">
            {product.options.list.map((x, i) => (
              <button
                key={x.label}
                onClick={() => setOpt(i)}
                className={`relative rounded-full border px-4 py-2.5 text-sm transition ${i === opt ? 'border-ink' : 'border-ink/15 text-ink/60 hover:border-ink/40'}`}
              >
                {i === opt && <motion.span layoutId="opt" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className={`relative ${i === opt ? 'text-paper' : ''}`}>{x.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <div className="flex items-center rounded-full border border-ink/15">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-12 w-11 text-lg" aria-label="Decrease">
              −
            </button>
            <span className="w-6 text-center tabular-nums">{qty}</span>
            <button onClick={() => setQty((q) => q + 1)} className="h-12 w-11 text-lg" aria-label="Increase">
              +
            </button>
          </div>
          <button onClick={addToBag} data-cursor="Add" className="h-12 flex-1 rounded-full bg-ink text-sm text-paper transition hover:bg-clay">
            Add to bag — <AnimatedPrice value={unit * qty} />
          </button>
        </div>

        <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-ink/10 pt-6 text-sm">
          <span className="text-ink/45">Dimensions</span>
          <span>{product.dims}</span>
          <span className="text-ink/45">Care</span>
          <span>{product.features.join(' · ')}</span>
          <span className="text-ink/45">Made</span>
          <span>Hand-thrown, fired twice to 1280°C</span>
        </div>
        <p className="mt-6 text-xs leading-relaxed text-ink/45">
          Each piece is made by hand, so glaze pooling and colour vary slightly — no two are identical.
        </p>
      </div>

      <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-paper/80 text-xl backdrop-blur transition hover:rotate-90">
        ×
      </button>
    </motion.div>
  )
}

export default function QuickView() {
  const { quickView, setQuickView } = useShop()
  const close = () => setQuickView(null)

  useEffect(() => {
    lockScroll(!!quickView)
    if (!quickView) return
    const onKey = (e) => e.key === 'Escape' && setQuickView(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [quickView, setQuickView])

  return (
    <AnimatePresence>
      {quickView && (
        <motion.div
          key="qv"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={close}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-soot/50 backdrop-blur-md md:items-center md:p-6"
        >
          <Panel key={quickView.product.id} product={quickView.product} initialGlaze={quickView.glaze} initialPattern={quickView.pattern} onClose={close} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

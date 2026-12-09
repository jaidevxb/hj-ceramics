import { useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion'
import { GLAZES } from '../data/glazes.js'
import { formatPrice } from '../data/site.js'
import { fromPrice, priceFor } from '../data/products.js'
import { useShop, useThumb } from '../store.jsx'
import { PATTERNS } from '../data/patterns.js'

export default function ProductCard({ product, defaultGlaze, index = 0 }) {
  const { setQuickView, add, pattern } = useShop()
  const [glaze, setGlaze] = useState(defaultGlaze)
  const [prevDefault, setPrevDefault] = useState(defaultGlaze)
  if (prevDefault !== defaultGlaze) {
    setPrevDefault(defaultGlaze)
    setGlaze(defaultGlaze)
  }
  const url = useThumb(product.shape, glaze, pattern, index < 6)

  // tactile tilt
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(mx, [0, 1], [-8, 8]), { stiffness: 200, damping: 20 })
  const imgX = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 150, damping: 20 })

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  const onLeave = () => {
    mx.set(0.5)
    my.set(0.5)
  }

  const quickAdd = (e) => {
    e.stopPropagation()
    add({
      productId: product.id,
      name: product.name,
      shape: product.shape,
      glaze,
      pattern,
      optionIndex: 0,
      optionLabel: product.options.list[0].label,
      unitPrice: priceFor(product, 0, glaze, pattern),
    })
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (index % 4) * 0.05 }}
      className="group"
    >
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        onClick={() => setQuickView({ product, glaze, pattern })}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        data-cursor="View"
        className="relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[1.6rem] bg-bone"
      >
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          style={{ background: `radial-gradient(circle at 50% 60%, ${GLAZES[glaze].hex}33, transparent 65%)` }}
        />
        <div className="absolute bottom-[16%] left-1/2 h-6 w-1/2 -translate-x-1/2 rounded-[50%] bg-ink/25 blur-xl" />
        <AnimatePresence mode="popLayout">
          {url ? (
            <motion.img
              key={url}
              src={url}
              alt={`${product.name} in ${GLAZES[glaze].name}${pattern !== 'none' ? `, hand-painted ${PATTERNS[pattern].name}` : ''}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              style={{ x: imgX }}
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain p-[8%] transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
            />
          ) : (
            <motion.div key="ph" exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center">
              <div className="h-1/2 w-1/2 animate-pulse rounded-full bg-sand/50" />
            </motion.div>
          )}
        </AnimatePresence>

        {product.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-paper/80 px-3 py-1 text-[11px] font-medium backdrop-blur">{product.badge}</span>
        )}
        <button
          onClick={quickAdd}
          aria-label={`Add ${product.name} to bag`}
          data-cursor="Add"
          className="absolute bottom-4 right-4 grid h-11 w-11 translate-y-2 place-items-center rounded-full bg-ink text-lg text-paper opacity-0 transition-all duration-500 hover:bg-clay group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100"
        >
          +
        </button>
      </motion.div>

      <div className="mt-4 flex items-start justify-between gap-3 px-1">
        <div>
          <h3 className="font-display text-2xl leading-tight">{product.name}</h3>
          <p className="mt-1 text-xs text-ink/50">
            {product.type} · {GLAZES[glaze].name}
            {pattern !== 'none' && <span className="text-clay"> · {PATTERNS[pattern].name}</span>}
          </p>
        </div>
        <p className="shrink-0 pt-1 text-sm tabular-nums">
          <span className="text-ink/45">from </span>
          {formatPrice(fromPrice(product, pattern))}
        </p>
      </div>
      <div className="mt-3 flex gap-1.5 px-1">
        {product.glazes.map((k) => (
          <button
            key={k}
            onMouseEnter={() => setGlaze(k)}
            onClick={() => setGlaze(k)}
            aria-label={GLAZES[k].name}
            className={`h-5 w-5 rounded-full ring-offset-2 ring-offset-paper transition ${k === glaze ? 'ring-1 ring-ink' : 'hover:scale-110'}`}
            style={{ background: GLAZES[k].hex }}
          />
        ))}
      </div>
    </motion.article>
  )
}

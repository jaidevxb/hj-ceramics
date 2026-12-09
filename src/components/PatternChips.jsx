import { motion } from 'framer-motion'
import { PATTERN_LIST, PAINTED } from '../data/patterns.js'
import { getPatternPreview } from '../three/patterns.js'

/** Row of hand-painted design swatches (optionally with "Plain"). */
export default function PatternChips({ value, onChange, plain = true, layoutId = 'pattern-chip', size = 'md' }) {
  const list = plain ? PATTERN_LIST : PAINTED
  const h = size === 'sm' ? 'h-7' : 'h-9'
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((p) => {
        const active = p.key === value
        const img = p.key === 'none' ? null : getPatternPreview(p.key)
        return (
          <button
            key={p.key}
            onClick={() => onChange(p.key)}
            title={p.note}
            data-cursor={active ? null : 'Paint'}
            className={`relative flex items-center gap-2 overflow-hidden rounded-full border py-1 pl-1 pr-3 text-xs transition ${
              active ? 'border-ink text-paper' : 'border-ink/10 hover:border-ink/40'
            }`}
          >
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
            <span
              className={`relative block aspect-[2/1] ${h} rounded-full bg-cover bg-center ring-1 ring-ink/10`}
              style={img ? { backgroundImage: `url(${img})` } : { background: 'linear-gradient(135deg,#ECE6DA,#D4CBBB)' }}
            />
            <span className="relative whitespace-nowrap">{p.name}</span>
          </button>
        )
      })}
    </div>
  )
}

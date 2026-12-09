import { useEffect, useRef } from 'react'
import { motion, useInView, animate, useMotionValue, useTransform } from 'framer-motion'

const STATS = [
  { value: 1280, suffix: '°C', label: 'Peak firing temperature', note: 'Hot enough to vitrify stoneware — non-porous, chip-resistant, built for daily use.' },
  { value: 2, suffix: '×', label: 'Fired twice', note: 'Bisque, then glaze. Nothing leaves the studio after a single firing.' },
  { value: 100, suffix: '%', label: 'Lead & cadmium free', note: 'Every glaze is food-safe, mixed in-house from mineral oxides.' },
  { value: 14, suffix: ' days', label: 'From clay to kiln', note: 'Throwing, drying, trimming, bisque, glazing, firing, sorting.' },
]

function Counter({ value, suffix }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString('en-IN'))
  useEffect(() => {
    if (inView) animate(mv, value, { duration: 2.2, ease: [0.22, 1, 0.36, 1] })
  }, [inView, mv, value])
  return (
    <span ref={ref} className="tabular-nums">
      <motion.span>{text}</motion.span>
      <span className="text-clay">{suffix}</span>
    </span>
  )
}

export default function Numbers() {
  return (
    <section className="bg-paper px-6 py-28 md:px-[6vw] md:py-40">
      <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="max-w-[14ch] font-display text-[clamp(2.6rem,5vw,5rem)] leading-[0.95]">
          Made slowly. <em className="text-stone">Made to last.</em>
        </h2>
        <p className="max-w-sm text-[15px] leading-relaxed text-ink/65">
          Stoneware fired this hot becomes glass-hard. It goes in the microwave, the dishwasher, the oven — and outlives the trends.
        </p>
      </div>
      <div className="grid grid-cols-1 border-t border-ink/10 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 1, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="group border-b border-ink/10 py-10 pr-6 sm:[&:nth-child(odd)]:border-r lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0"
          >
            <div className="font-display text-[clamp(3.5rem,6vw,6rem)] leading-none">
              <Counter value={s.value} suffix={s.suffix} />
            </div>
            <p className="mt-6 text-sm font-medium">{s.label}</p>
            <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-ink/55">{s.note}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

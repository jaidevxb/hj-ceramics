import { useRef } from 'react'
import { motion, useScroll, useTransform, useVelocity, useSpring, useAnimationFrame, useMotionValue } from 'framer-motion'
import { GLAZE_LIST } from '../data/glazes.js'

// Velocity-reactive marquee: scrolling faster spins the strip faster.
export default function Marquee() {
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [-2000, 0, 2000], [-4, 1, 4], { clamp: false })
  const dir = useRef(1)
  const x = useTransform(base, (v) => `${((v % 50) + 50) % 50 - 50}%`)

  useAnimationFrame((_, dt) => {
    let f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    base.set(base.get() + dir.current * -1.6 * (dt / 1000) * Math.max(1, Math.abs(f)))
  })

  const items = [...GLAZE_LIST, ...GLAZE_LIST]
  return (
    <section className="overflow-hidden border-y border-ink/10 bg-paper py-8">
      <motion.div style={{ x }} className="flex w-max whitespace-nowrap">
        {[0, 1].map((k) => (
          <div key={k} className="flex">
            {items.map((g, i) => (
              <span key={`${k}-${i}`} className="flex items-center gap-6 pr-6 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-none">
                <span className="inline-block h-[0.55em] w-[0.55em] rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 35% 30%, #fff8, transparent 45%), ${g.hex}` }} />
                <span className={i % 2 ? 'italic text-stone' : ''}>{g.name}</span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </section>
  )
}

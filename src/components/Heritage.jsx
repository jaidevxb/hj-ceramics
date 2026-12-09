import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { SITE } from '../data/site.js'

const PILLARS = [
  ['01', 'One family, one kiln', `Since ${SITE.established}, every piece has passed through our hands — from wedging the clay to packing the box.`],
  ['02', 'Small batches only', 'We fire a few hundred pieces at a time. If a glaze isn’t right, the whole batch goes back.'],
  ['03', 'Made for daily life', 'Microwave, dishwasher, oven. Ceramics are meant to be used, not kept for guests.'],
]

export default function Heritage() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const x = useTransform(scrollYProgress, [0, 1], ['10%', '-30%'])
  const year = useTransform(scrollYProgress, [0, 1], [60, -60])

  return (
    <section id="heritage" ref={ref} data-nav-theme="dark" className="relative overflow-hidden bg-soot px-6 py-28 text-paper md:px-[6vw] md:py-40">
      <motion.div style={{ x }} className="pointer-events-none absolute left-0 top-10 whitespace-nowrap font-display text-[22vw] leading-none text-paper/[0.04]">
        Since {SITE.established} — Since {SITE.established}
      </motion.div>

      <div className="relative grid gap-16 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="eyebrow mb-6 text-ember">Our kiln</p>
          <h2 className="font-display text-[clamp(2.8rem,5.6vw,6rem)] leading-[0.92]">
            A small workshop with <em className="text-gold">a very hot heart.</em>
          </h2>
          <motion.p style={{ y: year }} className="mt-14 font-display text-[clamp(6rem,14vw,13rem)] leading-none text-paper/90">
            {SITE.established}
          </motion.p>
          <p className="eyebrow text-paper/40">The year the first kiln was lit</p>
        </div>

        <div className="flex flex-col justify-end">
          {PILLARS.map(([n, t, d], i) => (
            <motion.div
              key={n}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-15% 0px' }}
              transition={{ duration: 1, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-[3rem_1fr] gap-4 border-t border-paper/10 py-8"
            >
              <span className="font-display text-xl text-ember">{n}</span>
              <div>
                <h3 className="font-display text-3xl">{t}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-paper/55">{d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

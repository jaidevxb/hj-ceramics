import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

const TEXT =
  'We don’t make ceramics for shelves. We make them for the first cup of chai, the Sunday biryani, the stem of jasmine on the windowsill. Things that get used every day — and quietly get better with every year.'

export default function Manifesto() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = TEXT.split(' ')

  return (
    <section ref={ref} className="relative bg-paper px-6 py-[22vh] md:px-[8vw]">
      <p className="eyebrow mb-10 text-stone">A family kiln</p>
      <p className="max-w-[22ch] font-display text-[clamp(2.4rem,5.6vw,6rem)] leading-[1.02] tracking-[-0.01em] md:max-w-[26ch]">
        {words.map((w, i) => {
          const start = i / words.length
          const end = start + 1 / words.length
          return <Word key={i} progress={scrollYProgress} range={[start, end]} accent={/chai|biryani|jasmine/.test(w)}>{w}</Word>
        })}
      </p>
    </section>
  )
}

function Word({ children, progress, range, accent }) {
  const opacity = useTransform(progress, range, [0.12, 1])
  const y = useTransform(progress, range, [8, 0])
  return (
    <motion.span style={{ opacity, y }} className={`mr-[0.25em] inline-block ${accent ? 'italic text-clay' : ''}`}>
      {children}
    </motion.span>
  )
}

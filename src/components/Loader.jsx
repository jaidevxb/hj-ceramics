import { useEffect, useState } from 'react'
import { motion, AnimatePresence, animate, useMotionValue, useTransform } from 'framer-motion'
import { lockScroll } from './scroll.js'
import { LogoMark, Wordmark, EMBER } from './Logo.jsx'

export default function Loader() {
  const [done, setDone] = useState(false)
  const t = useMotionValue(0)
  const temp = useTransform(t, (v) => Math.round(v * 1280).toLocaleString('en-IN'))
  const width = useTransform(t, (v) => `${v * 100}%`)

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden'
    lockScroll(true)
    const c = animate(t, 1, { duration: 1.5, ease: [0.65, 0, 0.35, 1] })
    const id = setTimeout(() => {
      setDone(true)
      document.documentElement.style.overflow = ''
      lockScroll(false)
    }, 1650)
    return () => {
      c.stop()
      clearTimeout(id)
    }
  }, [t])

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="loader"
          exit={{ y: '-100%' }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-soot p-6 text-paper md:p-10"
        >
          <div className="flex items-center justify-between">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-3"
            >
              <LogoMark color={EMBER} size={56} />
              <Wordmark className="text-3xl" />
            </motion.span>
            <span className="eyebrow text-paper/50">Firing the kiln</span>
          </div>
          <div className="flex items-end justify-between gap-6">
            <div className="font-display text-[clamp(5rem,18vw,16rem)] leading-[0.8] tabular-nums">
              <motion.span>{temp}</motion.span>
              <span className="text-ember">°</span>
            </div>
            <span className="eyebrow mb-4 hidden text-paper/50 md:block">Kitchen &amp; household ceramics</span>
          </div>
          <div className="h-px w-full bg-paper/15">
            <motion.div style={{ width }} className="h-px bg-ember" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

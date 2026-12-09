import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useNavHidden from './useNavHidden.js'
import useNavTheme from './useNavTheme.js'
import { SITE } from '../data/site.js'
import { useShop } from '../store.jsx'
import { scrollToId } from './scroll.js'
import { LogoMark, Wordmark } from './Logo.jsx'

const LINKS = [
  ['story', 'The Craft'],
  ['glazes', 'Glazes'],
  ['collection', 'Shop'],
  ['heritage', 'Our Kiln'],
  ['visit', 'Visit'],
]

export default function Nav() {
  const { count, setCartOpen } = useShop()
  const hidden = useNavHidden()
  const onDark = useNavTheme()
  const [open, setOpen] = useState(false)

  const go = (id) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <>
      {/* Frosted glass bar (same material as the shop filter bar) — sits under
          both nav layers so the blended text and the clay mark float on top. */}
      <motion.div
        aria-hidden
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden && !open ? -110 : 0, opacity: open ? 0 : 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: hidden ? 0 : 0.1 }}
        data-nav-layer
        className={`pointer-events-none fixed inset-x-0 top-0 z-[49] h-[76px] border-b backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-700 md:h-[92px] ${
          onDark
            ? 'border-white/10 bg-soot/30 shadow-[0_12px_40px_-20px_rgba(0,0,0,0.6)]'
            : 'border-ink/10 bg-paper/75 shadow-[0_12px_40px_-20px_rgba(23,21,18,0.35)]'
        }`}
      />

      {/* The clay mark lives on its own layer so it keeps its true colour —
          the text layer below uses difference-blending to stay legible on
          both light and dark sections. */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden && !open ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: hidden ? 0 : 0.1 }}
        data-nav-layer
        className="pointer-events-none fixed left-0 top-0 z-[51] flex h-[76px] items-center px-5 md:h-[92px] md:px-10"
      >
        <button onClick={() => go('story')} data-cursor="Top" aria-label={SITE.brand} className="pointer-events-auto transition-transform duration-500 hover:-rotate-6 hover:scale-105">
          <LogoMark size={40} className="md:hidden" />
          <LogoMark size={50} className="hidden md:block" />
        </button>
      </motion.div>

      <motion.header
        data-nav-layer
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: hidden && !open ? -110 : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: hidden ? 0 : 0.1 }}
        className="fixed inset-x-0 top-0 z-50 text-white mix-blend-difference"
      >
        <div className="flex h-[76px] items-center justify-between px-5 md:h-[92px] md:px-10">
          <button onClick={() => go('story')} className="pl-[46px] text-[22px] md:pl-[56px] md:text-[27px]" data-cursor="Top" aria-label={SITE.brand}>
            <Wordmark />
          </button>
          <nav className="hidden items-center gap-9 md:flex">
            {LINKS.map(([id, label]) => (
              <button key={id} onClick={() => go(id)} className="group relative text-[13px] tracking-wide">
                {label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:origin-left group-hover:scale-x-100" />
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-5">
            <button onClick={() => setCartOpen(true)} className="flex items-center gap-2 text-[13px]" data-cursor="Bag">
              Bag
              <span className="grid h-6 min-w-6 place-items-center rounded-full border border-current px-1.5 text-[11px] tabular-nums">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={count} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }}>
                    {count}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
            <button onClick={() => setOpen((o) => !o)} className="flex h-8 w-8 flex-col items-center justify-center gap-1.5 md:hidden" aria-label="Menu">
              <span className={`block h-px w-6 bg-current transition ${open ? 'translate-y-[3.5px] rotate-45' : ''}`} />
              <span className={`block h-px w-6 bg-current transition ${open ? '-translate-y-[3.5px] -rotate-45' : ''}`} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-end bg-soot px-6 pb-16 text-paper md:hidden"
          >
            {LINKS.map(([id, label], i) => (
              <motion.button
                key={id}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => go(id)}
                className="border-b border-paper/10 py-3 text-left font-display text-5xl"
              >
                {label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

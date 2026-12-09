import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { motion } from 'framer-motion'
import './index.css'
import Logo, { LOGOS } from './components/Logo.jsx'
import { SITE } from './data/site.js'

const CLAY = '#B4583A'
const EMBER = '#FF6A2B'

function Card({ logo, i }) {
  const { Mark } = logo
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.06, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-[1.8rem] border border-ink/10 bg-paper"
    >
      <div className="grid grid-cols-2">
        <div className="grid aspect-square place-items-center bg-bone text-ink">
          <div className="h-1/2 w-1/2 [&>svg]:h-full [&>svg]:w-full">
            <Mark accent={CLAY} />
          </div>
        </div>
        <div className="grid aspect-square place-items-center bg-soot text-paper">
          <div className="h-1/2 w-1/2 [&>svg]:h-full [&>svg]:w-full">
            <Mark accent={EMBER} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-y border-ink/10 bg-paper px-5 py-4 text-ink">
        <span className="text-[15px]">
          <Logo variant={logo.id} accent={CLAY} size={28} />
        </span>
        <div className="flex items-end gap-3 text-ink">
          {[16, 24, 36].map((s) => (
            <span key={s} style={{ width: s, height: s }} className="inline-block [&>svg]:h-full [&>svg]:w-full">
              <Mark />
            </span>
          ))}
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-3xl">
            <span className="mr-3 text-clay">{String(i + 1).padStart(2, '0')}</span>
            {logo.name}
          </h2>
          <a href={`/?logo=${logo.id}`} className="shrink-0 rounded-full border border-ink/15 px-4 py-2 text-xs transition hover:border-ink hover:bg-ink hover:text-paper">
            Try it live →
          </a>
        </div>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/60">{logo.idea}</p>
      </div>
    </motion.article>
  )
}

function Sheet() {
  return (
    <main className="min-h-screen bg-paper px-5 py-16 text-ink md:px-[6vw] md:py-24">
      <p className="eyebrow text-stone">{SITE.brand} · Brand identity</p>
      <h1 className="mt-4 font-display text-[clamp(3rem,7vw,7rem)] leading-[0.9]">
        Logo <em className="text-clay">explorations.</em>
      </h1>
      <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink/60">
        Eight directions for the mark. Each is shown in clay on bone, ember on soot, as a navigation lockup, and at favicon sizes
        (16 / 24 / 36 px) to check it still reads small. Tap <b>Try it live</b> to see it on the real site.
      </p>
      <div className="mt-14 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {LOGOS.map((l, i) => (
          <Card key={l.id} logo={l} i={i} />
        ))}
      </div>
      <p className="mt-16 text-xs text-ink/40">
        To make one permanent, set <code className="rounded bg-bone px-1.5 py-0.5">logo</code> in src/data/site.js.
      </p>
    </main>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Sheet />
  </StrictMode>,
)

import { useMemo, useState } from 'react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { PRODUCTS, CATEGORIES, fromPrice } from '../data/products.js'
import { GLAZES, GLAZE_LIST } from '../data/glazes.js'
import { formatPrice } from '../data/site.js'
import { useShop } from '../store.jsx'
import ProductCard from './ProductCard.jsx'
import useNavHidden from './useNavHidden.js'
import PatternChips from './PatternChips.jsx'
import { PATTERNS } from '../data/patterns.js'

const SORTS = [
  ['featured', 'Featured'],
  ['low', 'Price: low to high'],
  ['high', 'Price: high to low'],
  ['name', 'A – Z'],
]

const MIN = Math.floor(Math.min(...PRODUCTS.map((p) => fromPrice(p))) / 100) * 100
// ceiling includes the priciest hand-painted design so nothing hides by default
const MAX = Math.ceil(Math.max(...PRODUCTS.map((p) => fromPrice(p, 'lotus'))) / 100) * 100

function Chip({ active, onClick, children, layoutId = 'chip' }) {
  return (
    <button onClick={onClick} className={`relative rounded-full px-4 py-2 text-[13px] transition-colors ${active ? 'text-paper' : 'text-ink/70 hover:text-ink'}`}>
      {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
      <span className="relative">{children}</span>
    </button>
  )
}

export default function Collection() {
  const { glazeFilter, setGlazeFilter, pattern, setPattern } = useShop()
  const navHidden = useNavHidden()
  const [category, setCategory] = useState('All')
  const [type, setType] = useState(null)
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(MAX)
  const [query, setQuery] = useState('')

  const types = category === 'All' ? [] : CATEGORIES[category]

  const list = useMemo(() => {
    let l = PRODUCTS.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (!type || p.type === type) &&
        (!glazeFilter || p.glazes.includes(glazeFilter)) &&
        fromPrice(p, pattern) <= maxPrice &&
        (!query || `${p.name} ${p.type} ${p.category} ${p.blurb}`.toLowerCase().includes(query.toLowerCase())),
    )
    if (sort === 'low') l = [...l].sort((a, b) => fromPrice(a, pattern) - fromPrice(b, pattern))
    if (sort === 'high') l = [...l].sort((a, b) => fromPrice(b, pattern) - fromPrice(a, pattern))
    if (sort === 'name') l = [...l].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'featured') l = [...l].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    return l
  }, [category, type, glazeFilter, maxPrice, query, sort, pattern])

  const reset = () => {
    setCategory('All')
    setType(null)
    setGlazeFilter(null)
    setMaxPrice(MAX)
    setQuery('')
  }
  const filtered = category !== 'All' || type || glazeFilter || maxPrice < MAX || query

  return (
    <section id="collection" className="bg-paper px-5 py-24 md:px-[5vw] md:py-32">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-5 text-stone">The Collection</p>
          <h2 className="font-display text-[clamp(3rem,7vw,7.5rem)] leading-[0.88]">
            For the kitchen. <br />
            <em className="text-clay">For the home.</em>
          </h2>
        </div>
        <div className="relative w-full md:w-72">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mugs, vases, plates…"
            className="w-full border-b border-ink/20 bg-transparent py-3 pr-8 text-sm outline-none transition placeholder:text-ink/35 focus:border-ink"
          />
          <span className="absolute right-0 top-3 text-ink/40">⌕</span>
        </div>
      </div>

      {/* filter bar */}
      <div
        className={`sticky z-30 mb-10 rounded-[1.4rem] border border-ink/10 bg-paper/80 p-2 backdrop-blur-xl transition-[top,box-shadow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${
          navHidden ? 'top-3 shadow-[0_12px_40px_-20px_rgba(23,21,18,0.35)]' : 'top-[84px] md:top-[104px]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1">
          <LayoutGroup id="cat">
            {['All', 'Kitchen', 'Household'].map((c) => (
              <Chip
                key={c}
                layoutId="cat-chip"
                active={category === c}
                onClick={() => {
                  setCategory(c)
                  setType(null)
                }}
              >
                {c}
              </Chip>
            ))}
          </LayoutGroup>
          <span className="mx-2 hidden h-5 w-px bg-ink/15 md:block" />
          <div className="ml-auto flex items-center gap-3 pr-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="cursor-pointer rounded-full bg-transparent py-2 pl-2 text-[13px] outline-none"
              aria-label="Sort"
            >
              {SORTS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {types.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="no-scrollbar flex gap-1 overflow-x-auto border-t border-ink/10 pt-2 mt-2">
                <LayoutGroup id="type">
                  <Chip layoutId="type-chip" active={!type} onClick={() => setType(null)}>
                    All {category.toLowerCase()}
                  </Chip>
                  {types.map((t) => (
                    <Chip key={t} layoutId="type-chip" active={type === t} onClick={() => setType(t)}>
                      {t}
                    </Chip>
                  ))}
                </LayoutGroup>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-2 grid gap-3 border-t border-ink/10 px-3 pb-2 pt-3 md:grid-cols-[1fr_auto] md:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow mr-1 text-ink/45">Glaze</span>
            {GLAZE_LIST.map((g) => (
              <button
                key={g.key}
                onClick={() => setGlazeFilter(glazeFilter === g.key ? null : g.key)}
                className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs transition ${
                  glazeFilter === g.key ? 'border-ink bg-ink text-paper' : 'border-ink/10 hover:border-ink/40'
                }`}
              >
                <span className="h-3 w-3 rounded-full" style={{ background: g.hex }} />
                {g.name}
              </button>
            ))}
          </div>
          <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 md:order-3 md:col-span-2">
            <span className="eyebrow mr-1 shrink-0 text-ink/45">Painted</span>
            <div className="shrink-0">
              <PatternChips value={pattern} onChange={setPattern} size="sm" layoutId="shop-pattern" />
            </div>
          </div>
          <label className="flex items-center gap-4 text-xs">
            <span className="eyebrow whitespace-nowrap text-ink/45">Up to</span>
            <input
              type="range"
              min={MIN}
              max={MAX}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(+e.target.value)}
              className="clay-range w-40"
              style={{ '--fill': `${((maxPrice - MIN) / (MAX - MIN)) * 100}%` }}
            />
            <span className="w-16 text-right tabular-nums">{formatPrice(maxPrice)}</span>
          </label>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between text-sm text-ink/55">
        <span>
          {list.length} {list.length === 1 ? 'piece' : 'pieces'}
          {glazeFilter && <> in <span className="text-ink">{GLAZES[glazeFilter].name}</span></>}
          {pattern !== 'none' && (
            <>
              , hand-painted in <span className="text-clay">{PATTERNS[pattern].name}</span> (+{formatPrice(PATTERNS[pattern].premium)} per piece)
            </>
          )}
        </span>
        {filtered && (
          <button onClick={reset} className="underline decoration-ink/30 underline-offset-4 hover:text-ink">
            Clear filters
          </button>
        )}
      </div>

      <motion.div layout className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} defaultGlaze={glazeFilter && p.glazes.includes(glazeFilter) ? glazeFilter : p.glazes[0]} />
          ))}
        </AnimatePresence>
      </motion.div>

      {list.length === 0 && (
        <div className="py-24 text-center">
          <p className="font-display text-4xl">Nothing out of the kiln yet.</p>
          <button onClick={reset} className="mt-6 rounded-full bg-ink px-6 py-3 text-sm text-paper">
            Show everything
          </button>
        </div>
      )}
    </section>
  )
}

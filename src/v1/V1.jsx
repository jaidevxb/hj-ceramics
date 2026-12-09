// ─────────────────────────────────────────────────────────────
//  V1: the Review 1 build.
//  Same brand, content and product data as the full site, but static:
//  no scroll story, no live 3D, no glaze studio, no hand-painted designs,
//  no cart. Product pictures are the same studio renders, shown as images.
// ─────────────────────────────────────────────────────────────
import { useMemo, useState } from 'react'
import { useThumb } from '../store.jsx'
import { PRODUCTS, fromPrice } from '../data/products.js'
import { GLAZES } from '../data/glazes.js'
import { SITE, formatPrice } from '../data/site.js'
import { LogoMark, Wordmark } from '../components/Logo.jsx'

const LINKS = [
  ['process', 'The Craft'],
  ['collection', 'Shop'],
  ['about', 'Our Kiln'],
  ['visit', 'Visit'],
]

export default function V1() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Process />
        <Collection />
        <About />
      </main>
      <Footer />
    </>
  )
}

function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-paper">
      <div className="flex h-[72px] items-center justify-between px-5 md:px-10">
        <a href="#top" className="flex items-center gap-3" aria-label={SITE.brand}>
          <LogoMark size={38} />
          <Wordmark className="text-[22px] md:text-[24px]" />
        </a>
        <nav className="hidden items-center gap-9 md:flex">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="text-[13px] tracking-wide text-ink/70 transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </nav>
        <a href="#collection" className="rounded-full bg-ink px-5 py-2.5 text-[13px] text-paper md:hidden">
          Shop
        </a>
      </div>
    </header>
  )
}

function Hero() {
  const url = useThumb('vessel', 'celadon', 'none', true)
  return (
    <section id="top" className="grid items-center gap-12 px-6 pb-16 pt-28 md:min-h-svh md:grid-cols-[1.1fr_1fr] md:px-[6vw] md:pt-24">
      <div>
        <p className="eyebrow mb-6 text-stone">
          {SITE.brand} · Est. {SITE.established}
        </p>
        <h1 className="font-display text-[clamp(3.2rem,6.6vw,8rem)] leading-[0.9] tracking-[-0.02em]">
          Born of earth.
          <br />
          <span className="italic text-clay">Finished by fire.</span>
        </h1>
        <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink/65">
          Hand-thrown kitchen and household ceramics, fired twice to 1280°C in our family kiln. Made to be used every single day.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#collection" className="rounded-full bg-ink px-6 py-3 text-sm text-paper transition-colors hover:bg-clay">
            Shop the collection
          </a>
          <a href="#process" className="rounded-full border border-ink/20 px-6 py-3 text-sm transition-colors hover:border-ink">
            See how it’s made
          </a>
        </div>
      </div>

      <figure className="relative">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-bone">
          {url ? (
            <img src={url} alt="The Kiln Vessel in Celadon" className="absolute inset-0 h-full w-full object-contain p-[10%]" draggable={false} />
          ) : (
            <div className="absolute inset-0 grid place-items-center">
              <div className="h-1/2 w-1/2 rounded-full bg-sand/50" />
            </div>
          )}
        </div>
        <figcaption className="mt-4 flex items-center gap-3 text-xs text-ink/55">
          <span className="h-3 w-3 rounded-full" style={{ background: GLAZES.celadon.hex }} />
          The Kiln Vessel · Celadon
        </figcaption>
      </figure>
    </section>
  )
}

const STEPS = [
  ['I', 'Earth & Wheel', 'Every piece begins as a fistful of river clay, wedged by hand and centred on the wheel. The walls rise in three slow pulls.'],
  ['II', 'Bisque', 'Dried for a week, then fired once at 900°C. Soft clay becomes porous bisque: hard as stone, and ready for glaze.'],
  ['III', 'Glaze', 'Dipped by hand, never sprayed, in glazes we mix ourselves from mineral oxides. Raw, it looks like chalk.'],
  ['IV', 'Fire', 'Twelve hours in the kiln at 1280°C. The glaze melts into glass and fuses to the body for good.'],
]

function Process() {
  return (
    <section id="process" className="scroll-mt-[72px] border-t border-ink/10 px-6 py-24 md:px-[6vw] md:py-28">
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-5 text-stone">The craft</p>
          <h2 className="max-w-[14ch] font-display text-[clamp(2.6rem,5vw,5rem)] leading-[0.95]">
            From clay to kiln in <em className="text-clay">fourteen days.</em>
          </h2>
        </div>
        <p className="max-w-sm text-[15px] leading-relaxed text-ink/65">
          Each piece goes through four stages and two firings before it leaves the studio.
        </p>
      </div>
      <ol className="grid gap-px overflow-hidden rounded-[1.6rem] border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([n, t, d]) => (
          <li key={n} className="bg-paper p-7 md:p-8">
            <span className="eyebrow text-clay">{n}</span>
            <h3 className="mt-4 font-display text-3xl">{t}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-ink/60">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

const SORTS = [
  ['featured', 'Featured'],
  ['low', 'Price: low to high'],
  ['high', 'Price: high to low'],
]

function Collection() {
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')

  const list = useMemo(() => {
    let l = PRODUCTS.filter((p) => category === 'All' || p.category === category)
    if (sort === 'low') l = [...l].sort((a, b) => fromPrice(a) - fromPrice(b))
    if (sort === 'high') l = [...l].sort((a, b) => fromPrice(b) - fromPrice(a))
    if (sort === 'featured') l = [...l].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    return l
  }, [category, sort])

  return (
    <section id="collection" className="scroll-mt-[72px] border-t border-ink/10 px-5 py-24 md:px-[5vw] md:py-28">
      <p className="eyebrow mb-5 text-stone">The collection</p>
      <h2 className="font-display text-[clamp(2.8rem,6vw,6rem)] leading-[0.9]">
        For the kitchen. <em className="text-clay">For the home.</em>
      </h2>

      <div className="mb-10 mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-ink/10 py-3">
        <div className="flex gap-1">
          {['All', 'Kitchen', 'Household'].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-[13px] transition-colors ${category === c ? 'bg-ink text-paper' : 'text-ink/65 hover:text-ink'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="cursor-pointer bg-transparent py-2 text-[13px] outline-none" aria-label="Sort">
          {SORTS.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <p className="mb-6 text-sm text-ink/55">
        {list.length} {list.length === 1 ? 'piece' : 'pieces'}
      </p>

      <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((p, i) => (
          <Card key={p.id} product={p} priority={i < 6} />
        ))}
      </div>
    </section>
  )
}

function Card({ product, priority }) {
  const [glaze, setGlaze] = useState(product.glazes[0])
  const url = useThumb(product.shape, glaze, 'none', priority)
  return (
    <article>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-bone">
        {url ? (
          <img src={url} alt={`${product.name} in ${GLAZES[glaze].name}`} className="absolute inset-0 h-full w-full object-contain p-[8%]" draggable={false} />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="h-1/2 w-1/2 rounded-full bg-sand/50" />
          </div>
        )}
        {product.badge && <span className="absolute left-4 top-4 rounded-full bg-paper px-3 py-1 text-[11px] font-medium">{product.badge}</span>}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3 px-1">
        <div>
          <h3 className="font-display text-2xl leading-tight">{product.name}</h3>
          <p className="mt-1 text-xs text-ink/50">
            {product.type} · {GLAZES[glaze].name}
          </p>
        </div>
        <p className="shrink-0 pt-1 text-sm tabular-nums">
          <span className="text-ink/45">from </span>
          {formatPrice(fromPrice(product))}
        </p>
      </div>
      <div className="mt-3 flex gap-1.5 px-1">
        {product.glazes.map((k) => (
          <button
            key={k}
            onClick={() => setGlaze(k)}
            aria-label={GLAZES[k].name}
            className={`h-5 w-5 rounded-full ring-offset-2 ring-offset-paper ${k === glaze ? 'ring-1 ring-ink' : ''}`}
            style={{ background: GLAZES[k].hex }}
          />
        ))}
      </div>
    </article>
  )
}

const PILLARS = [
  ['01', 'One family, one kiln', `Since ${SITE.established}, every piece has passed through our hands, from wedging the clay to packing the box.`],
  ['02', 'Small batches only', 'We fire a few hundred pieces at a time. If a glaze isn’t right, the whole batch goes back.'],
  ['03', 'Made for daily life', 'Microwave, dishwasher, oven. Ceramics are meant to be used, not kept for guests.'],
]

function About() {
  return (
    <section id="about" className="scroll-mt-[72px] bg-soot px-6 py-24 text-paper md:px-[6vw] md:py-28">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="eyebrow mb-6 text-ember">Our kiln</p>
          <h2 className="font-display text-[clamp(2.6rem,5vw,5.2rem)] leading-[0.92]">
            A small workshop with <em className="text-gold">a very hot heart.</em>
          </h2>
        </div>
        <div>
          {PILLARS.map(([n, t, d]) => (
            <div key={n} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-paper/10 py-7">
              <span className="font-display text-xl text-ember">{n}</span>
              <div>
                <h3 className="font-display text-3xl">{t}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-paper/55">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer id="visit" className="scroll-mt-[72px] bg-paper px-6 pt-24 md:px-[6vw]">
      <div className="grid gap-12 border-b border-ink/10 pb-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="eyebrow mb-6 text-stone">Visit the studio</p>
          <h2 className="max-w-[14ch] font-display text-[clamp(2.4rem,4.4vw,4.4rem)] leading-[0.95]">
            Come hold them <em className="text-clay">before you buy.</em>
          </h2>
          <a
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi ${SITE.brand}, I'd like to visit the showroom.`)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex rounded-full bg-ink px-7 py-4 text-sm text-paper transition-colors hover:bg-clay"
          >
            Chat with us on WhatsApp →
          </a>
        </div>
        <div className="space-y-1 text-[15px] leading-relaxed text-ink/70">
          <p className="eyebrow mb-4 text-stone">Showroom</p>
          {SITE.address.map((l) => (
            <p key={l}>{l}</p>
          ))}
          <p className="pt-3">{SITE.hours}</p>
        </div>
        <div className="space-y-1 text-[15px] leading-relaxed text-ink/70">
          <p className="eyebrow mb-4 text-stone">Contact</p>
          <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="block hover:text-ink">
            {SITE.phone}
          </a>
          <a href={`mailto:${SITE.email}`} className="block hover:text-ink">
            {SITE.email}
          </a>
        </div>
      </div>
      <div className="flex flex-col justify-between gap-3 py-6 text-xs text-ink/45 md:flex-row">
        <span>
          © {new Date().getFullYear()} {SITE.brand}. Handmade, fired twice.
        </span>
        <a href={SITE.designer.url} target="_blank" rel="noreferrer" className="hover:text-ink">
          Designed by <span className="font-display text-base italic text-clay">{SITE.designer.name}</span>
        </a>
        <a href="#top" className="hover:text-ink">
          Back to the top ↑
        </a>
      </div>
    </footer>
  )
}

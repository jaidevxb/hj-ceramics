import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useShop, useThumb } from '../store.jsx'
import { GLAZES } from '../data/glazes.js'
import { PATTERNS } from '../data/patterns.js'
import { SITE, formatPrice } from '../data/site.js'
import { lockScroll } from './scroll.js'

function Line({ item }) {
  const { setQty } = useShop()
  const url = useThumb(item.shape, item.glaze, item.pattern ?? 'none', true)
  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40, height: 0, paddingTop: 0, paddingBottom: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex gap-4 overflow-hidden border-b border-ink/10 py-5"
    >
      <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-bone">
        {url && <img src={url} alt="" className="h-full w-full object-contain p-1.5" />}
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <p className="font-display text-xl leading-tight">{item.name}</p>
          <p className="text-sm tabular-nums">{formatPrice(item.unitPrice * item.qty)}</p>
        </div>
        <p className="mt-1 flex items-center gap-2 text-xs text-ink/50">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: GLAZES[item.glaze]?.hex }} />
          {GLAZES[item.glaze]?.name}
          {item.pattern && item.pattern !== 'none' && <span className="text-clay">· {PATTERNS[item.pattern]?.name}</span>} · {item.optionLabel}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center rounded-full border border-ink/15 text-sm">
            <button onClick={() => setQty(item.key, item.qty - 1)} className="h-8 w-8" aria-label="Decrease">
              −
            </button>
            <span className="w-5 text-center tabular-nums">{item.qty}</span>
            <button onClick={() => setQty(item.key, item.qty + 1)} className="h-8 w-8" aria-label="Increase">
              +
            </button>
          </div>
          <button onClick={() => setQty(item.key, 0)} className="text-xs text-ink/45 underline-offset-4 hover:text-ink hover:underline">
            Remove
          </button>
        </div>
      </div>
    </motion.li>
  )
}

export default function CartDrawer() {
  const { items, subtotal, cartOpen, setCartOpen, count } = useShop()

  useEffect(() => {
    lockScroll(cartOpen)
    if (!cartOpen) return
    const onKey = (e) => e.key === 'Escape' && setCartOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cartOpen, setCartOpen])

  const message = encodeURIComponent(
    [
      `Hello ${SITE.brand}! I'd like to order:`,
      '',
      ...items.map((x) => `• ${x.name} — ${GLAZES[x.glaze]?.name}${x.pattern && x.pattern !== 'none' ? `, hand-painted ${PATTERNS[x.pattern]?.name}` : ''}, ${x.optionLabel} × ${x.qty} = ${formatPrice(x.unitPrice * x.qty)}`),
      '',
      `Subtotal: ${formatPrice(subtotal)}`,
      '',
      'Please confirm availability and delivery. Thank you!',
    ].join('\n'),
  )

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div key="cart" className="fixed inset-0 z-[80]" initial="closed" animate="open" exit="closed">
          <motion.div
            variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }}
            transition={{ duration: 0.4 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-soot/40 backdrop-blur-sm"
          />
          <motion.aside
            variants={{ open: { x: 0 }, closed: { x: '100%' } }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-7 py-6">
              <h3 className="font-display text-3xl">
                Your bag <span className="text-ink/35">({count})</span>
              </h3>
              <button onClick={() => setCartOpen(false)} className="grid h-10 w-10 place-items-center rounded-full text-xl transition hover:rotate-90 hover:bg-bone" aria-label="Close">
                ×
              </button>
            </div>

            <div data-lenis-prevent className="flex-1 overflow-y-auto px-7">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-4xl">Your bag is empty.</p>
                  <p className="mt-3 max-w-xs text-sm text-ink/55">Everything we make is waiting for a table. Go find yours.</p>
                  <button
                    onClick={() => {
                      setCartOpen(false)
                      setTimeout(() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }), 400)
                    }}
                    className="mt-8 rounded-full bg-ink px-6 py-3 text-sm text-paper"
                  >
                    Browse the collection
                  </button>
                </div>
              ) : (
                <ul>
                  <AnimatePresence initial={false}>
                    {items.map((x) => (
                      <Line key={x.key} item={x} />
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-ink/10 px-7 py-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-ink/55">Subtotal</span>
                  <span className="font-display text-3xl tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-2 text-xs text-ink/45">Delivery and gift-wrapping confirmed when we reply. Studio pickup is always free.</p>
                <a
                  href={`https://wa.me/${SITE.whatsapp}?text=${message}`}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Send"
                  className="mt-5 flex h-13 items-center justify-center gap-3 rounded-full bg-ink py-4 text-sm text-paper transition hover:bg-[#1f8f4e]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
                  </svg>
                  Order on WhatsApp
                </a>
                <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="mt-3 block text-center text-xs text-ink/50 underline-offset-4 hover:underline">
                  or call {SITE.phone}
                </a>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

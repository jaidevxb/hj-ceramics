import { motion } from 'framer-motion'
import { SITE } from '../data/site.js'
import { scrollToId } from './scroll.js'

export default function Footer() {
  return (
    <footer id="visit" className="relative overflow-hidden bg-paper px-6 pt-28 md:px-[6vw]">
      <div className="grid gap-14 border-b border-ink/10 pb-20 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="eyebrow mb-6 text-stone">Visit the studio</p>
          <h2 className="max-w-[14ch] font-display text-[clamp(2.6rem,5vw,5rem)] leading-[0.95]">
            Come hold them <em className="text-clay">before you buy.</em>
          </h2>
          <a
            href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Hi ${SITE.brand}, I'd like to visit the showroom.`)}`}
            target="_blank"
            rel="noreferrer"
            data-cursor="Chat"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 text-sm text-paper transition hover:bg-clay"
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
          <p className="pt-3 text-sm text-ink/45">Bulk & corporate gifting orders welcome.</p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 py-6 text-xs text-ink/45 md:flex-row">
        <span>© {new Date().getFullYear()} {SITE.brand}. Handmade, fired twice.</span>
        <div className="flex flex-col gap-1.5 md:items-center">
          <a
            href={SITE.designer.url}
            target="_blank"
            rel="noreferrer"
            data-cursor="Hello"
            className="group inline-flex items-center gap-2 text-ink/60 transition hover:text-ink"
          >
            <span>Designed &amp; crafted with</span>
            <motion.svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 fill-clay"
              animate={{ scale: [1, 1.22, 1, 1.12, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}
              aria-label="love"
            >
              <path d="M12 21s-7.5-4.6-9.6-9.4C.9 8.1 3.1 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.6 0 5.8 3.6 4.3 7.1C19.5 16.4 12 21 12 21z" />
            </motion.svg>
            <span>by</span>
            <span className="font-display text-base italic text-clay">{SITE.designer.name}</span>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current opacity-60 transition group-hover:opacity-100" aria-hidden>
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
            </svg>
          </a>
          <a
            href={`https://wa.me/${SITE.designer.whatsapp}?text=${encodeURIComponent('Hi Harini! I saw the HJ Ceramics website and loved it.')}`}
            target="_blank"
            rel="noreferrer"
            data-cursor="Say hi"
            className="group/wa inline-flex items-center gap-1.5 text-[11px] text-ink/40 transition hover:text-ink"
          >
            Like this page? Let’s design yours ·
            <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current transition-colors group-hover/wa:fill-[#25D366]" aria-label="WhatsApp">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
            </svg>
            <span className="tabular-nums underline decoration-ink/20 underline-offset-4">{SITE.designer.phone}</span>
          </a>
        </div>
        <button onClick={() => scrollToId('story')} className="text-left hover:text-ink">
          Back to the top ↑
        </button>
      </div>

      <motion.h3
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        className="select-none whitespace-nowrap pb-[4vw] pt-[2vw] text-center font-display text-[15vw] leading-[0.95] tracking-[-0.03em]"
      >
        {SITE.brand.split(' ')[0]}
        <em className="text-clay"> {SITE.brand.split(' ').slice(1).join(' ')}</em>
      </motion.h3>
    </footer>
  )
}

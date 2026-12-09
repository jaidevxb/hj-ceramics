// Tiny bridge so any component can trigger a Lenis-smoothed scroll.
let lenis = null
export const setLenis = (l) => (lenis = l)
export const getLenis = () => lenis

const EASE = (t) => 1 - Math.pow(1 - t, 4)

/** Smooth-scroll to an absolute page position (works with or without Lenis). */
export function scrollToY(y, duration = 1.8) {
  if (lenis) lenis.scrollTo(y, { duration, easing: EASE })
  else window.scrollTo({ top: y, behavior: 'smooth' })
}

export function scrollToId(id, offset = 0) {
  const el = document.getElementById(id)
  if (!el) return
  scrollToY(el.getBoundingClientRect().top + window.scrollY + offset)
}

/** Jump to a point (0 → 1) inside the pinned story section. */
export function scrollToStory(progress, duration = 2.4) {
  const el = document.getElementById('story')
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY
  scrollToY(top + (el.offsetHeight - window.innerHeight) * progress, duration)
}

export function lockScroll(locked) {
  if (!lenis) return
  locked ? lenis.stop() : lenis.start()
}

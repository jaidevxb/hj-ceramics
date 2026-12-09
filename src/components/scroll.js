// Tiny bridge so any component can trigger a Lenis-smoothed scroll.
let lenis = null
export const setLenis = (l) => (lenis = l)
export const getLenis = () => lenis

export function scrollToId(id, offset = 0) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function lockScroll(locked) {
  if (!lenis) return
  locked ? lenis.stop() : lenis.start()
}

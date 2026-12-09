import { useEffect, useState } from 'react'

/** True when the content directly under the nav bar is a dark section
 *  (anything inside an element marked data-nav-theme="dark"). */
export default function useNavTheme() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const els = document.elementsFromPoint(window.innerWidth / 2, 40)
      const under = els.find((el) => !el.closest('[data-nav-layer]'))
      const themed = under?.closest('[data-nav-theme]')
      setDark(themed?.getAttribute('data-nav-theme') === 'dark')
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    // sections can flip theme while pinned (the kiln), so also watch the attribute
    const mo = new MutationObserver(schedule)
    mo.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['data-nav-theme'] })
    check()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])
  return dark
}

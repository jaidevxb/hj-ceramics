import { useState } from 'react'
import { useScroll, useMotionValueEvent } from 'framer-motion'

/** True while scrolling down past 400px — the nav tucks away, and anything
 *  docked under it (like the shop filter bar) can slide up to take its place. */
export default function useNavHidden() {
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 400)
  })
  return hidden
}

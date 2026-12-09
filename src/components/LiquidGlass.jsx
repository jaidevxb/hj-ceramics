import { useEffect, useId, useRef, useState } from 'react'

// ─────────────────────────────────────────────────────────────
//  Liquid Glass — Apple-style refractive capsule.
//
//  A displacement map is generated for the exact size of the element: near
//  the rim, pixels are pulled from further inside, so whatever scrolls behind
//  the glass bends and magnifies at the edges like a real lens. Each colour
//  channel is displaced by a slightly different amount for a subtle prismatic
//  fringe. Chromium renders the refraction; Safari/Firefox fall back to a
//  clean frosted blur with the same rims and highlight.
// ─────────────────────────────────────────────────────────────

const supportsRefraction = () =>
  typeof window !== 'undefined' &&
  (!!window.chrome || !!navigator.userAgentData?.brands?.some((b) => /Chromium/i.test(b.brand)))

function makeMap(w, h, band) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  const img = g.createImageData(w, h)
  const r = h / 2
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // signed distance inside a capsule (stadium)
      const cx = Math.min(Math.max(x + 0.5, r), w - r)
      const dx = x + 0.5 - cx
      const dy = y + 0.5 - r
      const dist = Math.hypot(dx, dy) || 1
      const inset = r - dist
      let ox = 0
      let oy = 0
      if (inset > 0 && inset < band) {
        const k = Math.pow(1 - inset / band, 2.2)
        // sample from further inside → the edge magnifies like a lens
        ox = -(dx / dist) * k
        oy = -(dy / dist) * k
      }
      const i = (y * w + x) * 4
      img.data[i] = 128 + ox * 127
      img.data[i + 1] = 128 + oy * 127
      img.data[i + 2] = 128
      img.data[i + 3] = 255
    }
  }
  g.putImageData(img, 0, 0)
  return c.toDataURL()
}

export default function LiquidGlass({ className = '', strength = 46, children, style }) {
  const ref = useRef(null)
  const id = useId().replace(/:/g, '')
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [map, setMap] = useState(null)
  const [refract] = useState(supportsRefraction)

  // keep the map matched to the element's size
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width)
      const h = Math.round(e.contentRect.height)
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!refract || !size.w || !size.h) return
    setMap(makeMap(size.w, size.h, Math.min(size.h * 0.5, 34)))
  }, [size, refract])

  // specular highlight drifts toward the pointer
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const onMove = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const mx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
        el.style.setProperty('--mx', `${(mx * 100).toFixed(1)}%`)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  const filter = refract && map ? `url(#lg-${id}) blur(0.6px) saturate(140%) brightness(1.03)` : 'blur(14px) saturate(150%) brightness(1.02)'

  return (
    <div ref={ref} className={`liquid-glass ${className}`} style={{ ...style, backdropFilter: filter, WebkitBackdropFilter: 'blur(14px) saturate(180%)' }}>
      {refract && map && (
        <svg width="0" height="0" className="absolute" aria-hidden>
          <filter id={`lg-${id}`} x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" result="dR" />
            <feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength * 0.92} xChannelSelector="R" yChannelSelector="G" result="dG" />
            <feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength * 0.84} xChannelSelector="R" yChannelSelector="G" result="dB" />
            <feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
            <feBlend in="r" in2="g" mode="screen" result="rg" />
            <feBlend in="rg" in2="b" mode="screen" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  )
}

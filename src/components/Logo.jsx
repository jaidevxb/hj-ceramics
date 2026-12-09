import { useId } from 'react'
import { SITE } from '../data/site.js'

// The Kiln Vessel's real wall profile (the same curve as the 3D model), mirrored,
// with "HJ" carved out of its belly like a maker's stamp.
export const VESSEL_PATH =
  'M20 46H28C31.5 46 33.4 42.5 34.4 39C35.9 34 36.2 28.5 34.9 24.4C33.4 19.6 29.8 15.6 27.4 12C26.2 10.2 25.6 8 26 6.6C26.3 5.2 27.4 3.9 28.6 3.2L11.4 3.2C12.6 3.9 13.7 5.2 14 6.6C14.4 8 13.8 10.2 12.6 12C10.2 15.6 6.6 19.6 5.1 24.4C3.8 28.5 4.1 34 5.6 39C6.6 42.5 8.5 46 12 46Z'

export const CLAY = '#B4583A'
export const EMBER = '#FF6A2B'

/** The vessel mark. `color` fills the vessel; the letters are cut through. */
export function LogoMark({ color = CLAY, size = 40, className = '' }) {
  const id = useId()
  return (
    <svg viewBox="0 0 40 48" width={size * (40 / 48)} height={size} className={className} aria-hidden>
      <mask id={id}>
        <rect width="40" height="48" fill="white" />
        <text x="20" y="34" textAnchor="middle" fontSize="15" fill="black" style={{ fontFamily: '"Instrument Serif", serif' }}>
          HJ
        </text>
      </mask>
      <path d={VESSEL_PATH} fill={color} mask={`url(#${id})`} />
    </svg>
  )
}

/** Wordmark text, inherits colour. */
export function Wordmark({ className = '' }) {
  const [first, ...rest] = SITE.brand.split(' ')
  return (
    <span className={`font-display leading-none tracking-tight ${className}`}>
      {first} <em className="opacity-80">{rest.join(' ')}</em>
    </span>
  )
}

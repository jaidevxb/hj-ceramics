import { useId } from 'react'
import { SITE } from '../data/site.js'

// ─────────────────────────────────────────────────────────────
//  HJ Ceramics — logo explorations.
//  Every mark is drawn with `currentColor`, so it works on light, dark and
//  blend-mode backgrounds. `accent` adds an optional second colour.
// ─────────────────────────────────────────────────────────────

// The Kiln Vessel's real wall profile (same curve as the 3D model), mirrored.
const VESSEL =
  'M20 46H28C31.5 46 33.4 42.5 34.4 39C35.9 34 36.2 28.5 34.9 24.4C33.4 19.6 29.8 15.6 27.4 12C26.2 10.2 25.6 8 26 6.6C26.3 5.2 27.4 3.9 28.6 3.2L11.4 3.2C12.6 3.9 13.7 5.2 14 6.6C14.4 8 13.8 10.2 12.6 12C10.2 15.6 6.6 19.6 5.1 24.4C3.8 28.5 4.1 34 5.6 39C6.6 42.5 8.5 46 12 46Z'

const serif = { fontFamily: '"Instrument Serif", serif' }

function VesselMark({ accent }) {
  const id = useId()
  return (
    <svg viewBox="0 0 40 48" fill="none">
      <mask id={id}>
        <rect width="40" height="48" fill="white" />
        <text x="20" y="34" textAnchor="middle" fontSize="15" style={serif} fill="black">
          HJ
        </text>
      </mask>
      <path d={VESSEL} fill={accent ?? 'currentColor'} mask={`url(#${id})`} />
    </svg>
  )
}

function DippedMark({ accent }) {
  const id = useId()
  return (
    <svg viewBox="0 0 40 48" fill="none">
      <clipPath id={id}>
        <rect x="0" y="27" width="40" height="22" />
      </clipPath>
      <path d={VESSEL} fill={accent ?? 'currentColor'} clipPath={`url(#${id})`} />
      <path d={VESSEL} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

function SealMark({ accent }) {
  const id = useId()
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="24" cy="24" r="14.5" stroke="currentColor" strokeWidth="0.8" />
      <path id={id} d="M24 24m-18.4 0a18.4 18.4 0 1 1 36.8 0a18.4 18.4 0 1 1 -36.8 0" />
      <text fontSize="3.7" fill="currentColor" style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
        <textPath href={`#${id}`} textLength="113" lengthAdjust="spacing">
          HJ CERAMICS · COIMBATORE · EST {SITE.established} ·
        </textPath>
      </text>
      <text x="24" y="29.5" textAnchor="middle" fontSize="15" fontStyle="italic" style={serif} fill={accent ?? 'currentColor'}>
        hj
      </text>
    </svg>
  )
}

function RingsMark({ accent }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor">
      {[21, 17, 13, 9, 5].map((r, i) => (
        <circle key={r} cx={24 + i * 0.7} cy={24 - i * 0.5} r={r} strokeWidth={i === 0 ? 1.6 : 1} opacity={1 - i * 0.12} />
      ))}
      <circle cx="27.6" cy="21.6" r="1.6" fill={accent ?? 'currentColor'} stroke="none" />
    </svg>
  )
}

function KilnMark({ accent }) {
  return (
    <svg viewBox="0 0 40 48" fill="none">
      <path d="M4 46V20C4 11.2 11.2 4 20 4S36 11.2 36 20V46" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2 46H38" stroke="currentColor" strokeWidth="1.6" />
      <path d="M20 44C14.5 44 13 39.5 15.2 35.6C16.4 33.5 16.2 31.4 15.6 29.8C18.8 30.8 20.4 33.2 20.2 35.4C21.4 34.4 22 32.6 21.6 30.6C25.4 33 27 36.6 26.2 39.6C25.5 42.3 23.2 44 20 44Z" fill={accent ?? 'currentColor'} />
      <text x="20" y="24" textAnchor="middle" fontSize="11" style={serif} fill="currentColor">
        HJ
      </text>
    </svg>
  )
}

function LigatureMark({ accent }) {
  return (
    <svg viewBox="0 0 48 48" fill="none">
      <text x="22" y="36" textAnchor="middle" fontSize="38" fontStyle="italic" style={serif} fill="currentColor">
        hj
      </text>
      <path d="M31.6 4.8C31.6 4.8 34.6 8.6 34.6 10.6C34.6 12.3 33.3 13.6 31.6 13.6S28.6 12.3 28.6 10.6C28.6 8.6 31.6 4.8 31.6 4.8Z" fill={accent ?? 'currentColor'} />
    </svg>
  )
}

function WheelMark({ accent }) {
  return (
    <svg viewBox="0 0 40 48" fill="none">
      <g transform="translate(8 0) scale(0.6 0.86)">
        <path d={VESSEL} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      </g>
      <ellipse cx="20" cy="42.5" rx="17" ry="3.6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8.5 45.2C12 46.3 16 46.8 20 46.8S28 46.3 31.5 45.2" stroke={accent ?? 'currentColor'} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function StackMark({ accent }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M8 12H40M10 12C11 19 16.5 23 24 23S37 19 38 12" />
      <path d="M5 24H43M7 24C8 32 15 36.5 24 36.5S40 32 41 24" />
      <path d="M17 44H31" stroke={accent ?? 'currentColor'} strokeWidth="2.4" />
      <path d="M24 36.5V44" strokeWidth="1.2" opacity="0.5" />
    </svg>
  )
}

export const LOGOS = [
  { id: 'vessel', name: 'The Vessel', Mark: VesselMark, idea: 'Our signature amphora — the exact profile of the 3D Kiln Vessel — with HJ carved out of its belly like a maker’s stamp.' },
  { id: 'dipped', name: 'Half-Dipped', Mark: DippedMark, idea: 'A vessel caught mid-dip: glaze climbs the lower half. Tells the whole craft story in one glance.' },
  { id: 'seal', name: 'Potter’s Seal', Mark: SealMark, idea: 'The chop mark potters press into a pot’s foot. Heritage, handmade, rooted in Coimbatore.' },
  { id: 'rings', name: 'Throwing Rings', Mark: RingsMark, idea: 'Looking down into a bowl on the wheel — slightly off-centre rings, the honest wobble of a hand-thrown piece.' },
  { id: 'kiln', name: 'Kiln Door', Mark: KilnMark, idea: 'The arched mouth of a kiln with a flame at the hearth. Warm, architectural, a little bit fiery.' },
  { id: 'ligature', name: 'Glaze Drop', Mark: LigatureMark, idea: 'A soft italic hj whose dot has become a single drop of glaze. Friendly, editorial, very boutique.' },
  { id: 'wheel', name: 'On the Wheel', Mark: WheelMark, idea: 'A slender vessel standing on the potter’s wheel. Monoline, calm, reads beautifully small.' },
  { id: 'stack', name: 'Stacked Bowls', Mark: StackMark, idea: 'Two nested bowls on a foot — the everyday kitchen side of the brand. Geometric and app-icon ready.' },
]

/** Mark + wordmark lockup. */
export default function Logo({ variant = SITE.logo, accent, size = 30, wordmark = true, className = '' }) {
  const entry = LOGOS.find((l) => l.id === variant) ?? LOGOS[0]
  const { Mark } = entry
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span style={{ width: size, height: size }} className="inline-block shrink-0 [&>svg]:h-full [&>svg]:w-full">
        <Mark accent={accent} />
      </span>
      {wordmark && (
        <span className="font-display text-[1.45em] leading-none tracking-tight">
          {SITE.brand.split(' ')[0]} <em className="opacity-80">{SITE.brand.split(' ').slice(1).join(' ')}</em>
        </span>
      )}
    </span>
  )
}

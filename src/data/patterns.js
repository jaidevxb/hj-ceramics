// Hand-painted overglaze designs. Each is painted by hand after the glaze firing
// and fixed in a third, gentler firing at ~800°C.
//   premium → added per piece
//   colors  → the paint palette (used for UI dots)
export const PATTERNS = {
  none: {
    key: 'none',
    name: 'Plain glaze',
    origin: 'No painting',
    premium: 0,
    colors: [],
    note: 'Just the glaze, nothing else. Quiet and timeless.',
  },
  kolam: {
    key: 'kolam',
    name: 'Kolam',
    origin: 'Tamil Nadu',
    premium: 350,
    colors: ['#9B2A1F', '#D99A1E'],
    note: 'The looping dot-and-line art drawn at every Tamil doorstep at dawn, brushed in kumkum red and turmeric.',
  },
  indigo: {
    key: 'indigo',
    name: 'Indigo Bloom',
    origin: 'Blue pottery florals',
    premium: 400,
    colors: ['#1C3F8F', '#2E9CA6'],
    note: 'Cobalt rosettes on a trailing turquoise vine, with a scalloped rim. A love letter to blue-pottery masters.',
  },
  paisley: {
    key: 'paisley',
    name: 'Mango Paisley',
    origin: 'Textile motif',
    premium: 400,
    colors: ['#DC8B1B', '#7C1D2C'],
    note: 'Saffron mangoes with maroon hearts, borrowed from grandmother’s silk sarees.',
  },
  lotus: {
    key: 'lotus',
    name: 'Lotus Pond',
    origin: 'Temple art',
    premium: 450,
    colors: ['#C8607A', '#3F6E52', '#B8925A'],
    note: 'Pink lotus petals rising from green leaves, edged in burnished gold.',
  },
  bands: {
    key: 'bands',
    name: 'Banded Brush',
    origin: 'Studio stripes',
    premium: 250,
    colors: ['#2A2421', '#A8461F', '#C99A3E'],
    note: 'Loose stripes painted while the piece spins on a banding wheel, drips and all.',
  },
  kantha: {
    key: 'kantha',
    name: 'Kantha Stitch',
    origin: 'Bengal running-stitch',
    premium: 300,
    colors: ['#233D7B', '#B4583A'],
    note: 'Rows of tiny dashes like hand-quilted kantha. Playful, modern, endlessly calm.',
  },
}

export const PATTERN_LIST = Object.values(PATTERNS)
export const PAINTED = PATTERN_LIST.filter((p) => p.key !== 'none')

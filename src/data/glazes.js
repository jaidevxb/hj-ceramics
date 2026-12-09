// Every glaze is a real physical material description used by the 3D renderer
// (colour, gloss, speckle) *and* the shop (name, story, price premium).
export const GLAZES = {
  celadon: {
    key: 'celadon',
    name: 'Celadon',
    hex: '#9CBBA6',
    roughness: 0.16,
    clearcoat: 1,
    speckle: 0.0,
    premium: 0,
    note: 'Pale jade, pooled thick in every curve.',
    story:
      'An iron-trace glaze that turns sea-glass green only in a starved, reduction flame. It pools darker where the wall bends — so no two pieces ever read the same.',
  },
  cobalt: {
    key: 'cobalt',
    name: 'Indigo Cobalt',
    hex: '#203D78',
    roughness: 0.12,
    clearcoat: 1,
    speckle: 0.0,
    premium: 150,
    note: 'Deep night-blue with a glassy depth.',
    story:
      'Cobalt oxide ground into a clear glaze — the colour of the old blue-pottery traditions, fired until it turns to liquid glass and catches every light in the room.',
  },
  ash: {
    key: 'ash',
    name: 'Ash White',
    hex: '#ECE6DA',
    roughness: 0.32,
    clearcoat: 0.7,
    speckle: 1,
    premium: 0,
    note: 'Soft milk-white with iron freckles.',
    story:
      'A satin white made with wood ash. Tiny iron flecks rise through it in the kiln, giving each plate a quiet, freckled character that food looks beautiful against.',
  },
  tenmoku: {
    key: 'tenmoku',
    name: 'Tenmoku',
    hex: '#2A1913',
    roughness: 0.08,
    clearcoat: 1,
    speckle: 0.0,
    premium: 250,
    note: 'Lustrous black, breaking to rust at the rim.',
    story:
      'A heavy iron glaze that fires to a mirror-black, then thins to a burnt amber wherever the edge is sharp. Dramatic on the table, warm in the hand.',
  },
  sand: {
    key: 'sand',
    name: 'Speckled Sand',
    hex: '#D4BF9C',
    roughness: 0.5,
    clearcoat: 0.25,
    speckle: 1,
    premium: 0,
    note: 'Warm oat tone, matte and grainy.',
    story:
      'A matte stoneware glaze with granite speckle. Feels like a river stone — soft, earthy and endlessly forgiving of everyday use.',
  },
  terracotta: {
    key: 'terracotta',
    name: 'Raw Terracotta',
    hex: '#B0573A',
    roughness: 0.9,
    clearcoat: 0,
    speckle: 0.6,
    premium: -50,
    note: 'Unglazed earth, burnished by hand.',
    story:
      'Bare red earthenware, burnished by hand and left to breathe. The same clay the potter’s wheel has spun for centuries — honest, porous and cool to the touch.',
  },
}

export const GLAZE_LIST = Object.values(GLAZES)

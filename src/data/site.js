// ─────────────────────────────────────────────────────────────
//  Business details — edit these to match the real shop.
// ─────────────────────────────────────────────────────────────
export const SITE = {
  brand: 'HJ Ceramics',
  short: 'HJ',
  tagline: 'Born of earth. Finished by fire.',
  established: '1998', // placeholder — replace with the real year
  // WhatsApp number in international format, digits only (e.g. 919876543210)
  whatsapp: '919894993138',
  phone: '+91 98949 93138',
  email: 'hjayy456@gmail.com',
  address: ['39, Bharathi Dasan Street', 'P N Pudur', 'Coimbatore, Tamil Nadu 641041', 'India'],
  hours: 'Mon – Sat · 10:00 – 19:30',
  currency: '₹',
  locale: 'en-IN',
  // logo concept used in the nav — see /logos.html for all options
  // (append ?logo=<id> to the URL to preview another one live)
  logo: (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('logo')) || 'vessel',
  designer: {
    name: 'Harini Jayshree',
    url: 'https://www.linkedin.com/in/harini-jayshree-2a7a22344/',
    phone: '+91 98949 93138',
    whatsapp: '919894993138',
  },
}

export const formatPrice = (n) =>
  SITE.currency + Math.round(n).toLocaleString(SITE.locale)

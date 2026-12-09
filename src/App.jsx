import { useEffect, useRef } from 'react'
import { ReactLenis } from 'lenis/react'
import { setLenis } from './components/scroll.js'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import Journey from './components/Journey.jsx'
import Manifesto from './components/Manifesto.jsx'
import Numbers from './components/Numbers.jsx'
import GlazeStudio from './components/GlazeStudio.jsx'
import Collection from './components/Collection.jsx'
import Heritage from './components/Heritage.jsx'
import Footer from './components/Footer.jsx'
import QuickView from './components/QuickView.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import Cursor from './components/Cursor.jsx'
import Toast from './components/Toast.jsx'
import Marquee from './components/Marquee.jsx'

const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const lenisRef = useRef(null)

  useEffect(() => {
    setLenis(lenisRef.current?.lenis ?? null)
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
  }, [])

  return (
    <ReactLenis root ref={lenisRef} options={{ lerp: reduced ? 1 : 0.085, wheelMultiplier: 0.9, smoothWheel: !reduced }}>
      <Loader />
      <Cursor />
      <Nav />
      <main>
        <Journey />
        <Manifesto />
        <Marquee />
        <Numbers />
        <GlazeStudio />
        <Collection />
        <Heritage />
      </main>
      <Footer />
      <QuickView />
      <CartDrawer />
      <Toast />
      <div className="grain" aria-hidden />
    </ReactLenis>
  )
}

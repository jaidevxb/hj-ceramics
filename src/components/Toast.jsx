import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useShop } from '../store.jsx'

export default function Toast() {
  const { toast, setToast, setCartOpen } = useShop()
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(id)
  }, [toast, setToast])

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: 40, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="pointer-events-auto flex items-center gap-4 rounded-full bg-ink py-2 pl-5 pr-2 text-sm text-paper shadow-2xl"
          >
            <span className="h-2 w-2 rounded-full bg-celadon" />
            {toast.text}
            <button
              onClick={() => {
                setToast(null)
                setCartOpen(true)
              }}
              className="rounded-full bg-paper px-4 py-1.5 text-ink"
            >
              View bag
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

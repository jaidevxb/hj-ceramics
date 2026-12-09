import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import V1 from './v1/V1.jsx'

// Review 1 build: the static V1 page. The full site lives on `main`.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <V1 />
  </StrictMode>,
)

import "./polyfills"

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { reloadOnceForChunkError } from "./components/ErrorBoundary"

// Vite fires this when a lazily loaded chunk or its CSS fails to load.
window.addEventListener("vite:preloadError", (event) => {
  if (reloadOnceForChunkError(event.payload)) event.preventDefault()
})

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)

/**
 * Scrolls to an element on the current page and moves focus to it.
 *
 * Plain `#id` links don't work in this app: with hash routing, `#templates`
 * is read as the route `/templates`. Use this instead for in-page jumps.
 * The target needs `tabIndex={-1}` so it can take focus.
 */
export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
  el.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  })
  el.focus({ preventScroll: true })
}

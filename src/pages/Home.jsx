import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import GardenHero from '../components/GardenHero.jsx'
import PathsMenu from '../components/PathsMenu.jsx'

// How long DISCOVER / "Back to the garden" take to glide through the
// transition. Long on purpose: the scattering should feel slow and calm.
const GLIDE_MS = 5200
// How lazily the animation follows the scrollbar (seconds). Even a fast
// flick of the mouse wheel becomes a slow, soft drift.
const EASE_SECONDS = 0.9

// Share of the scroll at the start where the garden holds completely still
const HOLD = 0.08

// Slow ease-in-out curve: starts gently, ends gently
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// The landing page is one tall section with a "sticky" stage inside it.
// The stage stays pinned to the screen while the section scrolls past, and
// how far we've scrolled through the section becomes `progress` (0 → 1).
// That single number drives everything: the dots (via the shader), the
// title fading away and the menu fading in. Scrolling back up rewinds it.
export default function Home() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const progressRef = useRef(0)   // the smoothed value everything displays
  const glideRef = useRef(() => {}) // cancels a running glide
  const location = useLocation()
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    let target = 0 // where the scrollbar says we are
    let raf = 0, last = 0

    const readScroll = () => {
      const rect = section.getBoundingClientRect()
      const scrollable = rect.height - window.innerHeight
      const raw = -rect.top / scrollable
      // The first few percent of scrolling changes nothing, so a small nudge
      // of the wheel doesn't start scattering the garden.
      target = Math.min(1, Math.max(0, (raw - HOLD) / (1 - HOLD)))
    }

    function show(p) {
      progressRef.current = p
      // CSS reads --p for the title and menu fades (see styles.css)
      stage.style.setProperty('--p', p.toFixed(4))
      // Only the visible layer should be clickable
      stage.classList.toggle('is-away', p > 0.3)
      stage.classList.toggle('is-open', p > 0.9)
    }

    // Each frame, move the shown progress a little way towards the target.
    // (1 - e^(-dt/τ) gives the same softness at 60Hz or 120Hz.)
    function tick(now) {
      const dt = last ? (now - last) / 1000 : 0
      last = now
      let p = progressRef.current
      p += (target - p) * (1 - Math.exp(-dt / EASE_SECONDS))
      if (Math.abs(target - p) < 0.0005) p = target
      show(p)
      if (p !== target) raf = requestAnimationFrame(tick)
      else { raf = 0; last = 0 }
    }

    function onScroll() {
      readScroll()
      // Reduced motion: no drifting; CSS cross-fades instead
      if (reduceMotion) { show(target); return }
      if (!raf) raf = requestAnimationFrame(tick)
    }

    // Coming back from a blog via "Back to the garden": open on the menu
    // (the end of the transition) instead of replaying it from the top.
    if (location.state && location.state.toPaths) {
      window.scrollTo(0, section.offsetTop + section.offsetHeight - window.innerHeight)
    }
    // On first paint, jump straight to wherever the page is (no drifting)
    readScroll()
    show(target)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      glideRef.current()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // A slow scripted scroll. The browser's own "smooth" scroll is over in
  // under a second, far too brisk for this, so we animate it ourselves.
  // Any wheel, touch or key from the visitor hands control back to them.
  function glideTo(y) {
    glideRef.current()
    if (reduceMotion) { window.scrollTo(0, y); return }
    const from = window.scrollY
    const start = performance.now()
    let raf = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - start) / GLIDE_MS)
      window.scrollTo(0, from + (y - from) * easeInOut(t))
      if (t < 1) raf = requestAnimationFrame(step)
    })
    const stop = () => {
      cancelAnimationFrame(raf)
      for (const e of ['wheel', 'touchstart', 'keydown']) window.removeEventListener(e, stop)
    }
    for (const e of ['wheel', 'touchstart', 'keydown']) window.addEventListener(e, stop, { passive: true })
    glideRef.current = stop
  }

  const discover = () => {
    const section = sectionRef.current
    glideTo(section.offsetTop + section.offsetHeight - window.innerHeight)
  }
  const backToGarden = () => glideTo(0)

  return (
    <main>
      <section className="home" ref={sectionRef}>
        <div className="home-stage" ref={stageRef}>
          <GardenHero progressRef={progressRef} onDiscover={discover} />
          <PathsMenu />
          <button className="back-link paths-back" onClick={backToGarden}>
            ← Back to the garden
          </button>
        </div>
      </section>
    </main>
  )
}

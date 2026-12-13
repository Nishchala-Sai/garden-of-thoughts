import { useEffect, useRef, useState } from 'react'

const VOLUME = 0.35          // quiet, so it stays in the background
const FADE_MS = 1800
const STORAGE_KEY = 'garden-music-muted'

// Gently fades an <audio> element's volume to `target`, then calls `done`.
function fadeTo(audio, target, done) {
  const from = audio.volume
  const start = performance.now()
  let raf
  const step = (now) => {
    const t = Math.min(1, (now - start) / FADE_MS)
    audio.volume = from + (target - from) * t
    if (t < 1) raf = requestAnimationFrame(step)
    else if (done) done()
  }
  raf = requestAnimationFrame(step)
  return () => cancelAnimationFrame(raf)
}

// Looping background music for the whole site, with a quiet mute toggle
// fixed to the top-right corner. The choice to mute is remembered between visits.
export default function BackgroundMusic({ src }) {
  const audioRef = useRef(null)
  const [muted, setMuted] = useState(() => localStorage.getItem(STORAGE_KEY) === '1')

  useEffect(() => {
    const audio = audioRef.current
    let stopFade = () => {}
    let cancelled = false // set when muted again or the page is left

    function start() {
      audio.volume = 0
      // Browsers block sound until the visitor has interacted with the page,
      // so on a fresh visit this usually fails and we wait for the first
      // click, tap or key press (scrolling alone doesn't count).
      audio.play()
        .then(() => {
          if (cancelled) { audio.pause(); return }
          stopFade = fadeTo(audio, VOLUME)
        })
        .catch(() => {
          if (cancelled) return
          const retry = () => { removeRetry(); start() }
          const removeRetry = () => {
            window.removeEventListener('pointerdown', retry)
            window.removeEventListener('keydown', retry)
          }
          window.addEventListener('pointerdown', retry, { once: true })
          window.addEventListener('keydown', retry, { once: true })
          stopFade = removeRetry
        })
    }

    if (muted) {
      stopFade = fadeTo(audio, 0, () => audio.pause())
    } else {
      start()
    }
    return () => { cancelled = true; stopFade() }
  }, [muted])

  // Leaving the page: stop the music
  useEffect(() => () => audioRef.current && audioRef.current.pause(), [])

  function toggle() {
    const next = !muted
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
    setMuted(next)
  }

  return (
    <>
      <audio ref={audioRef} src={src} loop preload="auto" />
      <button
        className="music-toggle"
        onClick={toggle}
        aria-pressed={muted}
        aria-label={muted ? 'Unmute music' : 'Mute music'}
      >
        {muted ? 'Unmute' : 'Mute'}
      </button>
    </>
  )
}

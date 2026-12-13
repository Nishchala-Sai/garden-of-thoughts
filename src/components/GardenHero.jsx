import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { buildGarden, toGeometry, vertexShader, fragmentShader } from './gardenScene.js'

// When the settling intro started. Kept outside the component so it survives
// the hero being unmounted (e.g. visiting a blog and coming back): the intro
// plays once per visit, and afterwards the garden is simply there, settled.
// A full page reload starts a fresh visit.
let introStart = null

// Full-screen pointillist garden: a sunlit wall corner seen from outside,
// with jasmine spilling over it and a bush of ixora and ajisai at its foot.
//
// progressRef.current (0 → 1) comes from the page scroll. It is read on every
// frame rather than passed as a prop, so scrolling never re-renders React.
export default function GardenHero({ progressRef, onDiscover }) {
  const mountRef = useRef(null)
  const replayRef = useRef(() => {})

  useEffect(() => {
    const mount = mountRef.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    const pr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(pr)
    renderer.setClearColor(0xfbf4e0)
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10)
    const uniforms = {
      uTime: { value: 0 },
      uPx: { value: 1 },
      uMotion: { value: reduceMotion ? 0 : 1 },
      uProgress: { value: 0 },
    }
    const material = new THREE.ShaderMaterial({
      uniforms, vertexShader, fragmentShader,
      transparent: true, depthWrite: false, depthTest: false,
    })
    let points = null

    function build() {
      const W = mount.clientWidth, H = mount.clientHeight, A = W / H
      renderer.setSize(W, H)
      cam.left = -A; cam.right = A; cam.updateProjectionMatrix()
      // dot sizes were designed for a 600px-tall hero
      uniforms.uPx.value = (pr * H) / 600
      if (points) { scene.remove(points); points.geometry.dispose() }
      points = new THREE.Points(toGeometry(buildGarden(A)), material)
      scene.add(points)
    }
    build()

    // Reduced motion: skip the intro and show the settled garden
    if (introStart === null) introStart = performance.now() - (reduceMotion ? 10000 : 0)
    let t0 = introStart
    replayRef.current = () => { t0 = introStart = performance.now() }

    // Only animate while the hero is on screen
    let visible = true, raf = 0
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) loop()
    })
    io.observe(mount)

    function loop() {
      if (!visible) { raf = 0; return }
      const p = progressRef ? progressRef.current : 0
      // Once fully dispersed the canvas is blank paper: skip the drawing work
      // but keep the loop alive so scrolling back up repaints it.
      if (p < 1 || uniforms.uProgress.value < 1) {
        uniforms.uTime.value = (performance.now() - t0) / 1000
        uniforms.uProgress.value = p
        renderer.render(scene, cam)
      }
      raf = requestAnimationFrame(loop)
    }
    loop()

    // Repaint the composition for the new shape after resizing stops
    let resizeTimer
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 200) }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
      io.disconnect()
      if (points) points.geometry.dispose()
      material.dispose()
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  return (
    <header className="hero">
      <div className="hero-canvas" ref={mountRef} aria-hidden="true" />
      <div className="hero-title">
        <h1>GARDEN OF<br />THOUGHTS</h1>
        <p className="signature">— Nishchala —</p>
        <button className="discover" onClick={onDiscover}>Discover</button>
      </div>
      <button className="hero-replay" onClick={() => replayRef.current()}>Replay</button>
    </header>
  )
}

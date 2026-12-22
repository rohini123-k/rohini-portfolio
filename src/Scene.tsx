import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Scene() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }) } catch { return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x241445, 1.6))
    const sun = new THREE.DirectionalLight(0xffffff, 2)
    sun.position.set(3, 5, 6); scene.add(sun)
    const solid = (g: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.25, metalness: 0.35 }))
      m.position.set(x, y, z); scene.add(m); return m
    }
    const hero = solid(new THREE.TorusKnotGeometry(1.4, 0.45, 160, 24), 0x7c5cff, 3, 0, 0)
    const shapes = [hero,
      solid(new THREE.SphereGeometry(0.7, 40, 40), 0xff8a3d, 5.2, 2.2, -2),
      solid(new THREE.IcosahedronGeometry(0.8), 0x2ee6c5, 0.8, -2.4, -1),
      solid(new THREE.TorusGeometry(1.1, 0.35, 24, 60), 0xff8a3d, -5.5, -6, -3),
      solid(new THREE.BoxGeometry(1.4, 1.4, 1.4), 0x2ee6c5, 5.5, -10, -3),
      solid(new THREE.OctahedronGeometry(1.3), 0x7c5cff, -5, -15, -3)]
    const labels = ['React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'JavaScript', 'Python'].map((text, i) => {
      const c = document.createElement('canvas'); c.width = 320; c.height = 80
      const g = c.getContext('2d')!
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(0, 0, 320, 80, 40); g.fill()
      g.fillStyle = '#241445'; g.font = 'bold 38px sans-serif'; g.textAlign = 'center'; g.fillText(text, 160, 54)
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }))
      s.scale.set(1.2, 0.3, 1); scene.add(s); return { s, i }
    })
    let mx = 0, my = 0, y = 0, id = 0, wide = true
    const move = (e: PointerEvent) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5 }
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight
      wide = w > 800
      renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix()
      hero.position.set(wide ? 3 : 0, wide ? 0 : 2, 0); hero.scale.setScalar(wide ? 1 : 0.55)
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = (t: number) => {
      y += ((scrollY / Math.max(1, document.body.scrollHeight - innerHeight)) * -15 - y) * (still ? 1 : 0.06)
      cam.position.set(mx * 1.5, y - my, 9)
      cam.lookAt(0, y, 0)
      shapes.forEach((m, i) => { m.rotation.x = t / (4000 + i * 600); m.rotation.y = t / (3000 + i * 400) })
      labels.forEach(({ s, i }) => {
        const a = t / 7000 + (i / labels.length) * Math.PI * 2
        s.position.set(hero.position.x + Math.cos(a) * (wide ? 2.9 : 1.7), hero.position.y + Math.sin(a) * 2.3, Math.sin(a) * 1.5)
      })
      renderer.render(scene, cam)
      if (!still) id = requestAnimationFrame(draw)
    }
    const redraw = () => still && draw(0)
    size(); draw(0)
    addEventListener('resize', size); addEventListener('pointermove', move); addEventListener('scroll', redraw)
    return () => {
      cancelAnimationFrame(id); removeEventListener('resize', size); removeEventListener('pointermove', move); removeEventListener('scroll', redraw)
      renderer.dispose(); el.replaceChildren()
    }
  }, [])
  return <div className="scene" ref={ref} aria-hidden="true" />
}

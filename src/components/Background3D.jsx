import { useEffect, useRef } from 'react'

// ─────────────────────────────────────────────
//  Animated 3D background for the whole page.
//  Everything is drawn on one <canvas> with simple perspective maths (no 3D library):
//    1. a slowly turning sphere of points beside the hero text
//    2. a soft wave of points that rolls along the bottom of the screen
//    3. a few drifting specks for depth
//    4. a steady shower of meteors flying in from the distance
//  It pauses when the tab is hidden, and stays still if the visitor prefers reduced motion.
// ─────────────────────────────────────────────

const SKY = [56, 189, 248]
const INDIGO = [129, 140, 248]
const CORAL = [251, 113, 133]

const mix = (a, b, k) => [
  Math.round(a[0] + (b[0] - a[0]) * k),
  Math.round(a[1] + (b[1] - a[1]) * k),
  Math.round(a[2] + (b[2] - a[2]) * k),
]
const rgb = (c) => `rgb(${c[0]} ${c[1]} ${c[2]})`

// sky → indigo → coral, k from 0 to 1
const gradient = (k) => (k < 0.6 ? mix(SKY, INDIGO, k / 0.6) : mix(INDIGO, CORAL, (k - 0.6) / 0.4))

function makeSphere(count) {
  const pts = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * golden
    pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, a, color: rgb(gradient((y + 1) / 2)) })
  }
  return pts
}

function makeRing(count, radius, tilt, color) {
  const pts = []
  for (let i = 0; i < count; i++) pts.push((i / count) * Math.PI * 2)
  return { pts, radius, tilt, color }
}

function makeSpecks(count) {
  const pts = []
  for (let i = 0; i < count; i++) {
    pts.push({
      x: Math.random() * 2 - 1,
      y: Math.random(),
      depth: 0.25 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2,
      color: rgb(gradient(Math.random())),
    })
  }
  return pts
}

export default function Background3D() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const sphere = makeSphere(1100)
    const rings = [makeRing(140, 1.24, 1.15, rgb(SKY)), makeRing(170, 1.44, 1.32, rgb(INDIGO))]
    const specks = makeSpecks(70)
    const waveColors = Array.from({ length: 26 }, (_, j) => rgb(mix(SKY, INDIGO, j / 25)))

    let w = 0
    let h = 0
    let frame = 0
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const meteors = []
    let nextShower = 0.6 // seconds until the first group
    let lastT = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const dot = (x, y, size) => {
      if (size < 1.6) {
        ctx.fillRect(x - size / 2, y - size / 2, size, size)
      } else {
        ctx.beginPath()
        ctx.arc(x, y, size / 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const drawWave = (t) => {
      const focal = 620
      const horizon = h * 0.6
      const rows = waveColors.length
      const cols = w < 700 ? 34 : 64
      const span = 1500
      for (let j = 0; j < rows; j++) {
        const z = 120 + j * 62
        const scale = focal / (focal + z)
        const fade = 1 - j / rows
        ctx.fillStyle = waveColors[j]
        ctx.globalAlpha = 0.07 + fade * 0.3
        const size = 0.8 + scale * 1.7
        for (let i = 0; i <= cols; i++) {
          const x = (i / cols - 0.5) * 2 * span
          const y =
            250 +
            Math.sin(x * 0.0042 + t * 0.35 + z * 0.006) * 36 +
            Math.sin(z * 0.011 - t * 0.28 + x * 0.0013) * 26
          const sx = w / 2 + (x + pointer.x * 40) * scale
          if (sx < -4 || sx > w + 4) continue
          dot(sx, horizon + y * scale, size)
        }
      }
    }

    const drawSpecks = (t, scrollY) => {
      for (const s of specks) {
        const drift = (s.y - t * 0.006 * s.depth - (scrollY / h) * 0.12 * s.depth) % 1
        const y = (drift < 0 ? drift + 1 : drift) * h
        const x = w / 2 + s.x * w * 0.55 + Math.sin(t * 0.25 + s.phase) * 14 + pointer.x * 18 * s.depth
        ctx.fillStyle = s.color
        ctx.globalAlpha = (0.12 + 0.3 * s.depth) * (0.7 + 0.3 * Math.sin(t * 0.8 + s.phase))
        dot(x, y, 0.8 + s.depth * 1.6)
      }
    }

    // A steady meteor shower: a new group of meteors arrives about twice a second.
    // Each one lives in 3D space: it starts far away, small and faint, and flies toward
    // the viewer, so it grows, brightens and speeds up across the screen as it gets closer.
    const drawMeteors = (t) => {
      const dt = Math.min(0.05, Math.max(0, t - lastT))
      lastT = t
      if (still) return

      if (t > nextShower && meteors.length < 100) {
        nextShower = t + 0.3 + Math.random() * 0.5
        const count = (w < 700 ? 2 : 5) + Math.floor(Math.random() * 4)
        const side = Math.random() < 0.5 ? -1 : 1 // the whole group crosses the same way
        for (let i = 0; i < count; i++) {
          const life = 2.2 + Math.random() * 0.9
          const z = 1500 + Math.random() * 900
          meteors.push({
            x: -side * (Math.random() * 1700 - 300),
            y: -1100 + Math.random() * 1000,
            z,
            vx: side * (320 + Math.random() * 180),
            vy: 190 + Math.random() * 110,
            vz: -(z - 220 - Math.random() * 200) / life,
            wait: i * (0.25 + Math.random() * 0.5),
            age: 0,
            life,
          })
        }
      }

      const focal = 600
      const cx = w / 2
      const cy = h * 0.3
      const trail = 0.32 // seconds of travel shown as the tail
      ctx.lineCap = 'round'
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        if (m.wait > 0) {
          m.wait -= dt
          continue
        }
        m.age += dt
        if (m.age > m.life) {
          meteors.splice(i, 1)
          continue
        }
        m.x += m.vx * dt
        m.y += m.vy * dt
        m.z += m.vz * dt

        const scale = focal / (focal + m.z)
        const hx = cx + m.x * scale
        const hy = cy + m.y * scale
        const backScale = focal / (focal + m.z - m.vz * trail)
        const tx = cx + (m.x - m.vx * trail) * backScale
        const ty = cy + (m.y - m.vy * trail) * backScale
        const fade = Math.sin(Math.PI * (m.age / m.life)) // fades in, then out

        const line = ctx.createLinearGradient(hx, hy, tx, ty)
        line.addColorStop(0, 'rgb(232 240 255 / 0.9)')
        line.addColorStop(0.3, 'rgb(56 189 248 / 0.4)')
        line.addColorStop(1, 'rgb(129 140 248 / 0)')
        ctx.globalAlpha = fade * (0.4 + scale * 0.45)
        ctx.strokeStyle = line
        ctx.lineWidth = 1 + scale * 4.5
        ctx.beginPath()
        ctx.moveTo(hx, hy)
        ctx.lineTo(tx, ty)
        ctx.stroke()

        // glowing head
        const r = 5 + scale * 22
        const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, r)
        glow.addColorStop(0, 'rgb(232 240 255 / 0.9)')
        glow.addColorStop(0.25, 'rgb(56 189 248 / 0.35)')
        glow.addColorStop(1, 'rgb(56 189 248 / 0)')
        ctx.globalAlpha = fade * (0.45 + scale * 0.45)
        ctx.fillStyle = glow
        ctx.fillRect(hx - r, hy - r, r * 2, r * 2)
      }
    }

    const drawOrb = (t) => {
      const hero = document.getElementById('top')
      if (!hero) return
      const box = hero.getBoundingClientRect()
      if (box.bottom < -200) return

      const wide = w > 900
      const column = Math.min(w, 1120) / 2
      const cx = wide ? w / 2 + column / 2 : w * 0.8
      const cy = wide ? box.top + box.height / 2 : box.top + 120
      const R = wide ? Math.min(column * 0.36, 210) : 120
      const strength = (wide ? 1 : 0.4) * Math.max(0, Math.min(1, box.bottom / (h * 0.6)))
      if (strength <= 0) return

      // soft glow behind the sphere
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 2.2)
      glow.addColorStop(0, 'rgb(56 189 248 / 0.16)')
      glow.addColorStop(0.5, 'rgb(129 140 248 / 0.06)')
      glow.addColorStop(1, 'rgb(129 140 248 / 0)')
      ctx.globalAlpha = strength
      ctx.fillStyle = glow
      ctx.fillRect(cx - R * 2.2, cy - R * 2.2, R * 4.4, R * 4.4)

      const ry = t * 0.11 + pointer.x * 0.45
      const rx = 0.32 + pointer.y * 0.25
      const cosY = Math.cos(ry)
      const sinY = Math.sin(ry)
      const cosX = Math.cos(rx)
      const sinX = Math.sin(rx)
      const focal = R * 3.2

      const plot = (x, y, z, color, alpha, base) => {
        const x1 = x * cosY + z * sinY
        const z1 = z * cosY - x * sinY
        const y1 = y * cosX - z1 * sinX
        const z2 = z1 * cosX + y * sinX
        const scale = focal / (focal + z2 * R)
        const near = (1 - z2) / 2 // 1 = closest to the viewer
        ctx.fillStyle = color
        ctx.globalAlpha = strength * alpha * (0.14 + 0.86 * near * near)
        dot(cx + x1 * R * scale, cy + y1 * R * scale, (base + near * 1.7) * scale)
      }

      for (const p of sphere) {
        // the surface breathes very slightly
        const swell = 1 + 0.055 * Math.sin(p.y * 4 + t * 0.6) * Math.sin(p.a * 0.5 + t * 0.4)
        plot(p.x * swell, p.y * swell, p.z * swell, p.color, 0.9, 0.7)
      }

      for (const ring of rings) {
        const spin = t * 0.07 * (ring.radius > 1.3 ? -1 : 1)
        const ct = Math.cos(ring.tilt)
        const st = Math.sin(ring.tilt)
        for (const a of ring.pts) {
          const x = Math.cos(a + spin) * ring.radius
          const flat = Math.sin(a + spin) * ring.radius
          plot(x, flat * ct, flat * st, ring.color, 0.5, 0.5)
        }
      }
    }

    const draw = (ms) => {
      const t = still ? 12 : ms / 1000
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04
      ctx.clearRect(0, 0, w, h)
      drawWave(t)
      drawSpecks(t, window.scrollY)
      drawMeteors(t)
      drawOrb(t)
      ctx.globalAlpha = 1
    }

    const loop = (ms) => {
      draw(ms)
      frame = requestAnimationFrame(loop)
    }
    const start = () => {
      cancelAnimationFrame(frame)
      if (still) draw(0)
      else if (!document.hidden) frame = requestAnimationFrame(loop)
    }

    const onResize = () => {
      resize()
      if (still) draw(0)
    }
    const onScroll = () => {
      if (still) draw(0)
    }
    const onPointer = (e) => {
      pointer.tx = (e.clientX / w) * 2 - 1
      pointer.ty = (e.clientY / h) * 2 - 1
    }

    resize()
    start()
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', start)
    if (!still) window.addEventListener('pointermove', onPointer, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', start)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <div className="bg3d" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}

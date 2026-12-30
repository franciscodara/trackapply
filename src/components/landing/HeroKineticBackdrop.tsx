import React, { useEffect, useRef } from 'react'

interface Beam {
  horizontal: boolean
  lineIndex: number
  pos: number
  speed: number
  length: number
  color: string
  alpha: number
}

const BEAM_COLORS = [
  '129, 140, 248', // indigo-400
  '192, 132, 252', // violet-400
  '56, 189, 248',  // sky-400
  '52, 211, 153',  // emerald-400
]

export const HeroKineticBackdrop: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    const gridSize = 56
    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let rafId = 0
    let isVisible = true
    let beams: Beam[] = []

    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 }

    const createBeam = (randomizePos = false): Beam => {
      const horizontal = Math.random() > 0.42
      const maxLines = horizontal ? Math.max(1, rows) : Math.max(1, cols)
      const direction = Math.random() > 0.5 ? 1 : -1
      const length = 110 + Math.random() * 140
      const span = horizontal ? width : height
      const speed = (0.7 + Math.random() * 1.15) * direction

      return {
        horizontal,
        lineIndex: Math.floor(Math.random() * maxLines),
        pos: randomizePos
          ? Math.random() * span
          : direction > 0
            ? -length
            : span + length,
        speed,
        length,
        color: BEAM_COLORS[Math.floor(Math.random() * BEAM_COLORS.length)],
        alpha: 0.35 + Math.random() * 0.45,
      }
    }

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cols = Math.ceil(width / gridSize)
      rows = Math.ceil(height / gridSize)

      const beamCount = width < 640 ? 9 : 16
      beams = Array.from({ length: beamCount }, () => createBeam(true))

      if (prefersReducedMotion) {
        drawFrame(false)
      }
    }

    const drawGrid = () => {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.065)'
      ctx.lineWidth = 1

      ctx.beginPath()
      for (let x = 0; x <= width; x += gridSize) {
        ctx.moveTo(x + 0.5, 0)
        ctx.lineTo(x + 0.5, height)
      }
      for (let y = 0; y <= height; y += gridSize) {
        ctx.moveTo(0, y + 0.5)
        ctx.lineTo(width, y + 0.5)
      }
      ctx.stroke()

      // Subtle dots at intersections (brighten near cursor)
      const hasPointer = pointer.x > -1000 && pointer.y > -1000
      for (let x = 0; x <= width; x += gridSize) {
        for (let y = 0; y <= height; y += gridSize) {
          let glow = 0
          if (hasPointer) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < 180) {
              glow = 1 - dist / 180
            }
          }

          if (glow > 0.02) {
            ctx.fillStyle = `rgba(129, 140, 248, ${0.14 + glow * 0.58})`
            ctx.beginPath()
            ctx.arc(x + 0.5, y + 0.5, 1.4 + glow * 1.4, 0, Math.PI * 2)
            ctx.fill()
          } else {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.14)'
            ctx.fillRect(x, y, 1.2, 1.2)
          }
        }
      }
    }

    const drawFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height)

      // Smooth pointer interpolation
      if (pointer.tx > -1000) {
        if (pointer.x < -1000) {
          pointer.x = pointer.tx
          pointer.y = pointer.ty
        } else {
          pointer.x += (pointer.tx - pointer.x) * 0.1
          pointer.y += (pointer.ty - pointer.y) * 0.1
        }
      }

      drawGrid()

      // Soft cursor radial aura
      if (pointer.x > -1000) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          240
        )
        aura.addColorStop(0, 'rgba(99, 102, 241, 0.12)')
        aura.addColorStop(0.5, 'rgba(139, 92, 246, 0.05)')
        aura.addColorStop(1, 'rgba(99, 102, 241, 0)')
        ctx.fillStyle = aura
        ctx.fillRect(0, 0, width, height)
      }

      // Flowing luminous data beams along grid lines
      for (let i = 0; i < beams.length; i += 1) {
        const b = beams[i]
        if (advance) {
          b.pos += b.speed
          const limit = b.horizontal ? width : height
          if (
            (b.speed > 0 && b.pos - b.length > limit + 40) ||
            (b.speed < 0 && b.pos + b.length < -40)
          ) {
            beams[i] = createBeam(false)
            continue
          }
        }

        const dir = b.speed >= 0 ? 1 : -1

        if (b.horizontal) {
          const y = b.lineIndex * gridSize + 0.5
          const tailX = b.pos - b.length * dir
          const grad = ctx.createLinearGradient(tailX, y, b.pos, y)
          grad.addColorStop(0, `rgba(${b.color}, 0)`)
          grad.addColorStop(0.75, `rgba(${b.color}, ${b.alpha * 0.65})`)
          grad.addColorStop(1, `rgba(${b.color}, ${b.alpha})`)

          ctx.strokeStyle = grad
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(tailX, y)
          ctx.lineTo(b.pos, y)
          ctx.stroke()

          ctx.fillStyle = `rgba(${b.color}, ${Math.min(1, b.alpha + 0.25)})`
          ctx.beginPath()
          ctx.arc(b.pos, y, 2, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const x = b.lineIndex * gridSize + 0.5
          const tailY = b.pos - b.length * dir
          const grad = ctx.createLinearGradient(x, tailY, x, b.pos)
          grad.addColorStop(0, `rgba(${b.color}, 0)`)
          grad.addColorStop(0.75, `rgba(${b.color}, ${b.alpha * 0.65})`)
          grad.addColorStop(1, `rgba(${b.color}, ${b.alpha})`)

          ctx.strokeStyle = grad
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(x, tailY)
          ctx.lineTo(x, b.pos)
          ctx.stroke()

          ctx.fillStyle = `rgba(${b.color}, ${Math.min(1, b.alpha + 0.25)})`
          ctx.beginPath()
          ctx.arc(x, b.pos, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    const tick = () => {
      if (!isVisible || prefersReducedMotion) {
        rafId = 0
        return
      }
      drawFrame(true)
      rafId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (!prefersReducedMotion && isVisible && !rafId) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const rect = container.getBoundingClientRect()
      pointer.tx = e.clientX - rect.left
      pointer.ty = e.clientY - rect.top
    }

    const handlePointerLeave = () => {
      pointer.tx = -9999
      pointer.ty = -9999
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
        if (isVisible) {
          startLoop()
        } else if (rafId) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { threshold: 0.01 }
    )
    intersectionObserver.observe(container)

    const parent = container.parentElement
    parent?.addEventListener('pointermove', handlePointerMove, { passive: true })
    parent?.addEventListener('pointerleave', handlePointerLeave)

    resize()
    startLoop()

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      parent?.removeEventListener('pointermove', handlePointerMove)
      parent?.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      {/* Layer 1: Atmospheric animated aurora meshes */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[1100px] h-[540px] rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="lp-orb absolute top-16 -left-32 w-[420px] h-[420px] rounded-full bg-violet-600/18 blur-[100px]" />
      <div className="lp-orb-slow absolute top-32 -right-32 w-[460px] h-[460px] rounded-full bg-emerald-500/12 blur-[110px]" />

      {/* Layer 2: Interactive grid & luminous data beams */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Layer 3: Radial & bottom fade into slate-950 */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_65%_at_50%_20%,transparent_20%,rgba(2,6,23,0.72)_80%,#020617_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent" />
    </div>
  )
}

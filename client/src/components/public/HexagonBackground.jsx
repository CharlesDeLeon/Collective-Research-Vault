import { useEffect, useRef } from 'react'

const hash = (a, b, salt) => {
  let h = Math.imul(a + 0x1a2b3c, 0x27d4eb2d)
  h ^= Math.imul(b + 0x9e3779b9, 0x85ebca6b)
  h ^= Math.imul(salt + 0x165667b1, 0xc2b2ae35)
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

/**
 * Decorative honeycomb backdrop. The outlines and the light both come from
 * theme variables, so the same scene tints a light page and glows on a dark one.
 */
export default function HexagonBackground({
  className = '',
  size = 52,
  gap = 4,
  lineWidth = 1,
  lit = 0.14,
  speed = 1,
  wave = 0.7,
  radius = 160,
  opacity = 1,
}) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!root || !ctx) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -1e6, y: -1e6, active: false }
    const presses = []
    let width = 0
    let height = 0
    let elapsed = 2.4
    let startedAt = performance.now()
    let raf = 0
    let running = false
    let onScreen = true
    let outline = '#213062'
    let glow = '#FFBD42'
    let dark = false

    const readTheme = () => {
      const styles = getComputedStyle(document.documentElement)
      outline = styles.getPropertyValue('--color-fg').trim() || outline
      glow = styles.getPropertyValue('--color-gold').trim() || glow
      dark = document.documentElement.getAttribute('data-theme') === 'dark'
    }

    const draw = () => {
      if (width < 2 || height < 2) return
      const t = elapsed
      ctx.clearRect(0, 0, width, height)
      ctx.lineJoin = 'round'

      const hexRadius = size / Math.sqrt(3)
      const xStep = size + gap
      const yStep = 1.5 * hexRadius + gap
      const outlineAlpha = (dark ? 0.2 : 0.13) * opacity
      const glowAlpha = (dark ? 0.9 : 0.65) * opacity

      for (let col = -1; col * xStep <= width + xStep; col += 1) {
        for (let row = -1; row * yStep <= height + yStep; row += 1) {
          const x = col * xStep
          const y = row * yStep + (col % 2 !== 0 ? yStep / 2 : 0)

          const waveShift = 1 + wave * 0.35 * Math.sin(t * 0.1 + col * 0.3 + row * 0.2)
          let brightness = 0

          if (hash(col, row, 7) < lit * Math.max(0.2, waveShift)) {
            const phase = hash(col, row, 11) * Math.PI * 2
            const breath = 0.5 + 0.5 * Math.sin(t * (0.22 + hash(col, row, 19) * 0.1) * speed + phase)
            brightness = Math.pow(breath, 1.7)
          }

          if (pointer.active && !reduced.matches) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const spread = radius * 0.6
            brightness += Math.exp(-(dx * dx + dy * dy) / (2 * spread * spread)) * 0.5
          }

          for (let p = presses.length - 1; p >= 0; p -= 1) {
            const press = presses[p]
            const age = t - press.t
            if (age < 0 || age > 1.8) continue
            const distance = Math.hypot(x - press.x, y - press.y)
            const ring = Math.exp(-Math.pow((distance - age * 420) / 70, 2)) * (1 - age / 1.8)
            brightness += ring * 0.55
          }

          brightness = Math.min(1.25, brightness)

          ctx.beginPath()
          for (let k = 0; k < 6; k += 1) {
            const angle = (Math.PI / 180) * (60 * k - 90)
            const px = Math.round(x + hexRadius * Math.cos(angle)) + 0.5
            const py = Math.round(y + hexRadius * Math.sin(angle)) + 0.5
            if (k === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.closePath()

          ctx.strokeStyle = outline
          ctx.lineWidth = lineWidth
          ctx.globalAlpha = outlineAlpha
          ctx.stroke()

          if (brightness > 0.02) {
            ctx.strokeStyle = glow
            ctx.globalAlpha = glowAlpha * 0.16 * brightness
            ctx.lineWidth = lineWidth + 7 * brightness
            ctx.stroke()

            ctx.globalAlpha = glowAlpha * brightness
            ctx.lineWidth = lineWidth
            ctx.stroke()

            ctx.globalAlpha = glowAlpha * 0.07 * brightness
            ctx.fillStyle = glow
            ctx.fill()
          }
        }
      }
      ctx.globalAlpha = 1
    }

    const resize = () => {
      const rect = root.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    const tick = (now) => {
      if (!running) return
      elapsed = (now - startedAt) / 1000
      draw()
      raf = requestAnimationFrame(tick)
    }

    const sync = () => {
      const shouldRun = onScreen && !document.hidden && !reduced.matches
      if (shouldRun === running) {
        if (!running) draw()
        return
      }
      if (shouldRun) {
        running = true
        startedAt = performance.now() - elapsed * 1000
        raf = requestAnimationFrame(tick)
      } else {
        running = false
        cancelAnimationFrame(raf)
        elapsed = 2.4
        draw()
      }
    }

    const setPointer = (event) => {
      if (event.pointerType === 'touch') return
      const rect = root.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      pointer.x = x
      pointer.y = y
      pointer.active = x >= 0 && x <= width && y >= 0 && y <= height
      if (!running && !reduced.matches) draw()
    }

    const clearPointer = () => {
      if (!pointer.active) return
      pointer.active = false
      if (!running && !reduced.matches) draw()
    }

    const addPress = (event) => {
      if (reduced.matches) return
      if (event.target?.closest?.('a, button, input, textarea, select, label, [role="button"]')) return
      const rect = root.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      if (x < 0 || x > width || y < 0 || y > height) return
      presses.push({ x, y, t: elapsed })
      if (presses.length > 4) presses.shift()
      if (!running) draw()
    }

    const themeObserver = new MutationObserver(() => {
      readTheme()
      if (!running) draw()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(root)

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    })
    intersectionObserver.observe(root)

    window.addEventListener('pointermove', setPointer, { passive: true })
    window.addEventListener('pointerdown', addPress, { passive: true })
    window.addEventListener('blur', clearPointer)
    document.addEventListener('pointerleave', clearPointer)
    document.addEventListener('visibilitychange', sync)
    if (reduced.addEventListener) reduced.addEventListener('change', sync)
    else reduced.addListener(sync)

    readTheme()
    resize()
    sync()

    return () => {
      running = false
      cancelAnimationFrame(raf)
      themeObserver.disconnect()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('pointermove', setPointer)
      window.removeEventListener('pointerdown', addPress)
      window.removeEventListener('blur', clearPointer)
      document.removeEventListener('pointerleave', clearPointer)
      document.removeEventListener('visibilitychange', sync)
      if (reduced.removeEventListener) reduced.removeEventListener('change', sync)
      else reduced.removeListener(sync)
    }
  }, [size, gap, lineWidth, lit, speed, wave, radius, opacity])

  const mask = 'radial-gradient(ellipse 85% 75% at 50% 40%, #000 25%, transparent 100%)'

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ WebkitMaskImage: mask, maskImage: mask }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
}

import { useCallback, useRef, useState } from 'react'

const reduced = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Short press feedback for buttons. Pointer and keyboard activation share the
 * same `data-pressed` state so the CSS transition covers mouse, touch and Space/Enter.
 */
export default function usePressFeedback() {
  const [pressed, setPressed] = useState(false)
  const timer = useRef(0)

  const press = useCallback(() => {
    if (reduced()) return
    clearTimeout(timer.current)
    setPressed(true)
  }, [])

  const release = useCallback(() => {
    clearTimeout(timer.current)
    // Keep the pressed state for one frame so a very fast click is still visible.
    timer.current = window.setTimeout(() => setPressed(false), 90)
  }, [])

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === ' ' || e.key === 'Enter') press()
    },
    [press],
  )

  const onKeyUp = useCallback(
    (e) => {
      if (e.key === ' ' || e.key === 'Enter') release()
    },
    [release],
  )

  const setPressPoint = useCallback((e) => {
    if (reduced() || !e.currentTarget?.style) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    e.currentTarget.style.setProperty('--press-x', `${Math.max(0, Math.min(100, x))}%`)
    e.currentTarget.style.setProperty('--press-y', `${Math.max(0, Math.min(100, y))}%`)
  }, [])

  return {
    pressed,
    handlers: {
      onPointerDown: (e) => {
        setPressPoint(e)
        press()
      },
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
      onKeyDown,
      onKeyUp,
      onBlur: release,
    },
  }
}

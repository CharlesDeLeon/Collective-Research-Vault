import { useCallback, useEffect, useRef, useState } from 'react'

// Matches the ending-style duration used by the extracted dialog animation.
export const OVERLAY_EXIT_MS = 220

/**
 * Delays the real close callback so the exit animation can play.
 * Pass `open` when the component stays mounted between open/close cycles.
 * Reduced-motion users skip the delay entirely.
 */
export default function useOverlayClose(onClose, open = true, exitMs = OVERLAY_EXIT_MS) {
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const timer = useRef(0)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    closingRef.current = false
    setClosing(false) // eslint-disable-line react-hooks/set-state-in-effect
  }, [open])

  useEffect(
    () => () => {
      clearTimeout(timer.current)
    },
    [],
  )

  const close = useCallback(() => {
    if (closingRef.current) return
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      onCloseRef.current?.()
      return
    }
    closingRef.current = true
    setClosing(true)
    timer.current = window.setTimeout(() => onCloseRef.current?.(), exitMs)
  }, [exitMs])

  return { closing, close, state: closing ? 'ending' : 'open' }
}

import { useEffect, useId, useRef, useState } from 'react'
import { DotsIcon } from '../dashboard/icons'

export default function PostMenu({ items, label = 'More actions' }) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const ref = useRef(null)
  const uid = useId()
  const menuId = `${uid}-menu`
  const itemId = (i) => `${uid}-item-${i}`

  useEffect(() => {
    if (!open) return undefined
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const visible = items.filter(Boolean)
  const enabled = visible.map((item, i) => (item.disabled ? -1 : i)).filter((i) => i >= 0)
  const safeActive = enabled.includes(activeIndex) ? activeIndex : (enabled[0] ?? 0)

  const move = (step) => {
    if (!enabled.length) return
    if (!open) {
      setActiveIndex(step > 0 ? enabled[0] : enabled[enabled.length - 1])
      setOpen(true)
      return
    }
    const pos = enabled.indexOf(safeActive)
    const next = pos === -1 ? (step > 0 ? 0 : enabled.length - 1) : (pos + step + enabled.length) % enabled.length
    setActiveIndex(enabled[next])
  }

  const handleKey = (e) => {
    if (e.key === 'Escape') {
      if (open) {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
      }
      return
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      move(e.key === 'ArrowDown' ? 1 : -1)
      return
    }
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      if (enabled.length) {
        setActiveIndex(e.key === 'Home' ? enabled[0] : enabled[enabled.length - 1])
        if (!open) setOpen(true)
      }
      return
    }
    if (open && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      const item = visible[safeActive]
      if (item && !item.disabled) {
        setOpen(false)
        item.onSelect()
      }
      return
    }
    if (open && e.key === 'Tab') setOpen(false)
  }

  if (visible.length === 0) return null

  return (
    <div ref={ref} className={`relative ${open ? 'z-30' : ''}`}>
      <button
        type="button"
        onClick={() => {
          setActiveIndex(enabled[0] ?? 0)
          setOpen((v) => !v)
        }}
        onKeyDown={handleKey}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-activedescendant={open && enabled.length ? itemId(safeActive) : undefined}
        aria-label={label}
        className="grid size-9 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
      >
        <DotsIcon className="size-4" />
      </button>
      {open && (
        <ul
          id={menuId}
          role="menu"
          className="popover-motion absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-xl border border-white/10 bg-modal py-1 text-sm shadow-xl shadow-black/30"
        >
          {visible.map(({ label: text, icon: Icon, onSelect, danger, disabled }, i) => (
            <li key={text} role="none">
              <button
                id={itemId(i)}
                type="button"
                role="menuitem"
                tabIndex={-1}
                disabled={disabled}
                onMouseEnter={() => !disabled && setActiveIndex(i)}
                onClick={() => {
                  setOpen(false)
                  onSelect()
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left transition enabled:hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 ${
                  i === safeActive ? 'bg-white/10' : ''
                } ${danger ? 'text-danger-ink' : 'text-white/85'}`}
              >
                {Icon && <Icon className="size-4 shrink-0" />}
                {text}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

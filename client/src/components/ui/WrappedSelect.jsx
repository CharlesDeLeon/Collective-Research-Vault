import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDownIcon } from '../dashboard/icons'

export default function WrappedSelect({
  items = [],
  value,
  onChange,
  label = '',
  placeholder = 'Select an option',
  getItemId = (item) => item.id,
  getItemLabel = (item) => item.name,
  disabled = false,
  error = '',
  invalid = false,
  ariaLabel = 'Select',
  wrapperClassName = 'mt-1',
  className = '',
  labelClassName = 'block text-sm font-bold uppercase tracking-wide text-link',
  allowClear = true,
  variant = '',
}) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const box = useRef(null)
  const typed = useRef({ text: '', at: 0 })
  const uid = useId()
  const listId = `${uid}-list`
  const optionId = (i) => `${uid}-option-${i}`

  const options = [
    ...(allowClear ? [{ id: '', label: placeholder }] : []),
    ...items.map((item) => ({ id: String(getItemId(item)), label: String(getItemLabel(item) ?? '') })),
  ]
  const current = String(value ?? '')
  const selectedIndex = options.findIndex((o) => o.id === current)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null
  const safeActive = options.length ? Math.min(activeIndex, options.length - 1) : 0
  const student = variant === 'student'
  const optionTone = student ? 'text-white/85 hover:bg-white/10' : 'text-input-fg'
  const activeTone = student ? 'bg-white/10' : 'bg-fg/10'
  const optionClass = (o, i) =>
    `flex w-full min-w-0 items-center rounded-lg px-3 py-2 text-left text-sm wrap-anywhere transition ${
      o.id === current ? 'bg-gold/15 text-gold' : i === safeActive ? `${activeTone} ${optionTone}` : optionTone
    }`

  useEffect(() => {
    if (!open) return undefined
    const away = (e) => {
      if (!box.current?.contains(e.target)) setOpen(false)
    }
    const esc = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  const choose = (o) => {
    onChange(o.id)
    setOpen(false)
  }

  const show = (index) => {
    setActiveIndex(index)
    setOpen(true)
  }

  const move = (step) => {
    if (!options.length) return
    if (!open) {
      show(selectedIndex >= 0 ? selectedIndex : 0)
      return
    }
    setActiveIndex((i) => {
      const base = Math.min(i, options.length - 1)
      return (base + step + options.length) % options.length
    })
  }

  const handleKey = (e) => {
    if (disabled) return
    if (e.key === 'Escape') {
      if (open) {
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(1)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(-1)
      return
    }
    if (e.key === 'Home') {
      e.preventDefault()
      show(0)
      return
    }
    if (e.key === 'End') {
      e.preventDefault()
      show(Math.max(options.length - 1, 0))
      return
    }
    if (e.key === 'Enter' || e.key === ' ') {
      if (open) {
        e.preventDefault()
        const o = options[safeActive]
        if (o) choose(o)
      }
      return
    }
    if (e.key === 'Tab') {
      if (open) setOpen(false)
      return
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const now = Date.now()
      const state = typed.current
      if (now - state.at > 600) state.text = ''
      state.text += e.key.toLowerCase()
      state.at = now
      const from = open ? safeActive : selectedIndex >= 0 ? selectedIndex : 0
      let found = -1
      for (let i = 1; i <= options.length; i += 1) {
        const index = (from + i) % options.length
        if (options[index].label.toLowerCase().startsWith(state.text)) {
          found = index
          break
        }
      }
      if (found >= 0) {
        e.preventDefault()
        setActiveIndex(found)
        if (!open) setOpen(true)
      }
    }
  }

  const control =
    className || `border ${error || invalid ? 'border-danger' : 'border-select-line'} bg-select-bg px-3 py-2.5 text-input-fg`

  return (
    <div ref={box} className={`relative min-w-0 ${open ? 'z-30' : ''} ${wrapperClassName}`}>
      {label && (
        <label htmlFor={uid} className={labelClassName}>
          {label}
        </label>
      )}
      <div className={`relative min-w-0 max-w-full ${label ? 'mt-3' : ''}`}>
        <button
          id={uid}
          type="button"
          onClick={() => {
            setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
            setOpen((v) => !v)
          }}
          onKeyDown={handleKey}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={invalid || undefined}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && options.length ? optionId(safeActive) : undefined}
          className={`flex min-h-11 w-full min-w-0 max-w-full items-center justify-between ${
            student ? 'gap-3' : 'gap-2'
          } rounded-lg text-left text-sm outline-none transition focus:border-focus/60 focus:ring-2 focus:ring-focus/20 disabled:cursor-not-allowed disabled:opacity-60 ${control}`}
        >
          <span className="min-w-0 wrap-anywhere">{selected?.label || placeholder}</span>
          <ChevronDownIcon
            className={`size-4 shrink-0 ${student ? 'text-white/70' : 'text-fg-subtle'} transition ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
        {open && (
          <div
            id={listId}
            role="listbox"
            className={`popover-motion absolute left-0 right-0 top-full z-20 mt-1 w-full min-w-0 max-w-full rounded-lg border ${
              student ? 'border-white/15 bg-navy-900' : 'border-select-line bg-option-bg'
            } p-1 popover-shadow`}
          >
            {options.map((o, i) => (
              <button
                key={o.id || 'none'}
                id={optionId(i)}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={o.id === current}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => choose(o)}
                className={optionClass(o, i)}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <p role="alert" className="mt-1.5 text-xs text-danger-fg">{error}</p>}
    </div>
  )
}

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink } from 'react-router-dom'
import useOverlayClose from '../../hooks/useOverlayClose'
import Logo from '../Logo'
import ThemeToggle from '../gallery/ThemeToggle'
import GalleryNavLink from '../gallery/GalleryNavLink'
import { CloseIcon, LogoutIcon } from '../dashboard/icons'
import { ADMIN_NAV } from './adminNav'

const itemBase = 'flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 text-[0.9375rem] transition-colors'
const logoutButton =
  'grid size-9 shrink-0 place-items-center rounded-xl border-2 border-red-400/30 text-red-300 transition hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300'

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('') || '?'

export default function AdminDrawer({ open, onClose, user, onLogout }) {
  const closeRef = useRef(null)
  const { close, state } = useOverlayClose(onClose, open)

  useEffect(() => {
    if (!open) return undefined
    const previous = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = (e) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [open, close])

  if (!open) return null

  const name = user?.name ?? user?.full_name ?? 'Admin'

  return createPortal(
    <div className="fixed inset-0 z-50 font-display text-white lg:hidden">
      <div
        aria-hidden="true"
        onClick={close}
        data-state={state}
        className="overlay-motion absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <aside
        data-state={state}
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
        className="drawer-motion absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col overflow-hidden border-r border-white/10 bg-navy-900 p-5 shadow-2xl shadow-black/40"
      >
        <div className="flex shrink-0 items-center justify-between pb-6">
          <Link to="/" onClick={onClose} aria-label="CORE V home" className="flex items-center gap-2">
            <Logo className="size-10 sm:size-11 shrink-0 text-gold" />
            <span className="text-lg font-bold tracking-wide">
              CORE <span className="text-gold">V</span>
            </span>
          </Link>
          <ThemeToggle />
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="grid size-10 place-items-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <nav className="scrollbar-none flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pb-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon
            return item.disabled ? (
              <span key={item.label} aria-disabled="true" className={`${itemBase} cursor-not-allowed text-white/30`}>
                <Icon className="size-5" />
                {item.label}
              </span>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `${itemBase} ${
                    isActive
                      ? 'border-r-4 border-r-gold-edge bg-gold/10 text-gold'
                      : 'text-white/75 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="size-5" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="shrink-0 pt-2">
          <GalleryNavLink onClick={onClose} />
          <div className="mt-4 flex items-center gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-3 px-1 py-1">
              <div className="grid size-10 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-ink">
                {initials(name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="text-xs text-white/50">System Admin</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Log out"
              title="Log out"
              className={logoutButton}
            >
              <LogoutIcon className="size-4" />
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  )
}
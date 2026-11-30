import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Logo from '../Logo'
import useAuth from '../../context/useAuth'
import GalleryUserControls from './GalleryUserControls'
import ThemeToggle from './ThemeToggle'
import { HomeIcon } from '../dashboard/icons'
import { getRoleHome } from '../../utils/roleHome'
import RubberSegment from '../reactbits/RubberSegment'

const LINKS = [
  { to: '/gallery', label: 'Gallery', also: '/paper' },
  { to: '/about', label: 'About' },
  { to: '/access/status', label: 'Request Status' },
]

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const dashboard = `h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-[0.094rem] border-link/40 bg-link/5 px-3.5 text-sm font-medium text-link transition-colors hover:bg-link/10 sm:px-4 ${focus}`
const iconButton = `inline-flex size-11 shrink-0 items-center justify-center rounded-full border-[0.094rem] border-link/40 bg-link/5 text-link transition-colors hover:bg-link/10 sm:hidden ${focus}`
const menuRow = `flex min-h-11 w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-left text-[0.9375rem] text-fg transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus`

function DashboardShortcut({ to }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const id = useId()

  useEffect(() => {
    const onPopState = () => setOpen(false)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onFocusOut = (e) => {
      if (!rootRef.current?.contains(e.relatedTarget)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative col-start-1 row-start-2 shrink-0 justify-self-start">
      <Link to={to} className={`${dashboard} hidden sm:inline-flex`}>
        <HomeIcon className="size-4" aria-hidden="true" />
        <span className="whitespace-nowrap">Dashboard</span>
      </Link>
      <button
        type="button"
        aria-label="Dashboard"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={iconButton}
      >
        <HomeIcon className="size-5" aria-hidden="true" />
      </button>
      {open && (
        <div
          id={id}
          className="popover-motion absolute left-0 top-full z-20 mt-2 w-max rounded-xl border border-line bg-modal p-1.5 shadow-lg shadow-black/20 sm:hidden"
        >
          <Link to={to} onClick={() => setOpen(false)} className={menuRow}>
            <HomeIcon className="size-4" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
        </div>
      )}
    </div>
  )
}

export default function GalleryNavbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const active = LINKS.find(
    (l) => pathname === l.to || pathname.startsWith(`${l.to}/`) || (l.also && pathname.startsWith(l.also)),
  ) ?? LINKS[0]

  return (
    <header className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 py-3 max-[21.25rem]:gap-x-2 sm:flex sm:gap-x-3 sm:py-6">
      <Link
        to="/"
        aria-label="CORE V home"
        className="col-start-1 row-start-1 flex w-fit text-gold sm:mr-3"
      >
        <Logo className="size-10 text-gold sm:size-11" />
      </Link>

      {user && <DashboardShortcut to={getRoleHome(user.role)} />}

      <nav aria-label="Main" className="col-start-2 row-start-1 min-w-0 sm:w-auto">
        <RubberSegment
          items={LINKS.map((l) => ({ value: l.label, label: l.label, to: l.to }))}
          value={active.label}
          aria-label="Public pages"
          size="lg"
          height={50}
          draggable={false}
          radius={999}
          inset={3}
          equalSlots={false}
          stretch={70}
          squash={2}
          trackColor="var(--color-surface)"
          thumbColor="var(--color-link)"
          textColor="var(--color-fg)"
          activeTextColor="var(--color-on-link)"
          className="rubber-segment--gallery"
        />
      </nav>

      <div className="col-start-2 row-start-2 flex items-center justify-end gap-2 sm:ml-auto">
        <ThemeToggle />
        {user ? (
          <GalleryUserControls user={user} />
        ) : (
          <Link
            to="/login"
            className={`inline-flex h-11 items-center rounded-xl border-[0.094rem] border-link px-3.5 text-sm font-medium text-link hover:bg-link/10 sm:px-7 ${focus}`}
          >
            Login
          </Link>
        )}
      </div>
    </header>
  )
}

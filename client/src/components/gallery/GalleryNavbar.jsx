import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../Logo'
import useAuth from '../../context/useAuth'
import GalleryUserControls from './GalleryUserControls'
import ThemeToggle from './ThemeToggle'
import { HomeIcon } from '../dashboard/icons'
import { getRoleHome } from '../../utils/roleHome'
import RubberSegment from '../reactbits/RubberSegment'
import { skipNextPageAnimation } from '../../utils/pageAnimation'

const LINKS = [
  { to: '/gallery', label: 'Gallery', also: '/paper' },
  { to: '/about', label: 'About' },
  { to: '/access/status', label: 'Request Status' },
]

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const back = `hidden min-h-12 items-center gap-2 whitespace-nowrap rounded-full border-[0.094rem] border-link/40 bg-link/5 px-5 text-base font-medium text-link transition-colors hover:bg-link/10 sm:inline-flex ${focus}`

function DashboardShortcut({ to }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className="sm:hidden"
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="inline-flex items-center rounded-full border-[0.094rem] border-link/40 bg-link/5 text-link">
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          aria-label="Dashboard shortcut"
          onClick={() => setOpen((v) => !v)}
          className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-link/10 ${focus}`}
        >
          <HomeIcon className="size-5" aria-hidden="true" />
        </button>
        <Link
          id={panelId}
          to={to}
          onClick={() => setOpen(false)}
          className={`${open ? 'inline-flex' : 'hidden'} min-h-11 items-center whitespace-nowrap rounded-full pl-1 pr-4 text-sm font-medium transition-colors hover:bg-link/10 ${focus}`}
        >
          Dashboard
        </Link>
      </div>
    </div>
  )
}

export default function GalleryNavbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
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
      {user && (
        <Link to={getRoleHome(user.role)} className={back}>
          <HomeIcon className="size-4" aria-hidden="true" />
          <span className="whitespace-nowrap">Dashboard</span>
        </Link>
      )}
      <nav aria-label="Main" className="col-start-2 row-start-1 min-w-0 sm:w-auto">
        <RubberSegment
          items={LINKS.map((l) => l.label)}
          value={active.label}
          onChange={(label) => {
            const target = LINKS.find((l) => l.label === label)
            if (target && pathname !== target.to) {
              // The segment provides its own rubber motion; skip the page fade.
              skipNextPageAnimation()
              navigate(target.to)
            }
          }}
          aria-label="Public pages"
          size="md"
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
      <div className="col-span-2 row-start-2 flex items-center justify-between gap-2 sm:contents">
        {user && <DashboardShortcut to={getRoleHome(user.role)} />}
        <div className="ml-auto flex items-center gap-2 sm:justify-end">
          <ThemeToggle />
          {user ? (
            <GalleryUserControls user={user} />
          ) : (
            <Link
              to="/login"
              className={`inline-flex min-h-11 items-center rounded-xl border-[0.094rem] border-link px-3.5 text-base font-medium text-link hover:bg-link/10 sm:px-7 ${focus}`}
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

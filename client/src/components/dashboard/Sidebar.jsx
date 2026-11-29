import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link, NavLink, useLocation } from 'react-router-dom'
import useForum from '../../context/useForum'
import useOverlayClose from '../../hooks/useOverlayClose'
import ProfileTrigger from '../profile/ProfileTrigger'
import { ROUTES } from './constants'
import Logo from '../Logo'
import ThemeToggle from '../gallery/ThemeToggle'
import GalleryNavLink from '../gallery/GalleryNavLink'
import { HomeIcon, UsersIcon, BookIcon, BellIcon, PlusIcon, DocIcon, CommentIcon, UserIcon, FilterIcon, FlagIcon, AlertIcon, CloseIcon, MenuIcon, LogoutIcon } from './icons'

export const STUDENT_NAV = [
  { label: 'Home', to: ROUTES.home, icon: HomeIcon, end: true },
  { label: 'Forum', to: ROUTES.forum, icon: CommentIcon },
  { label: 'My Papers', to: ROUTES.myPapers, icon: DocIcon },
  { label: 'My Access', to: '/student/access', icon: BookIcon },
  { label: 'Groups', to: ROUTES.groups, icon: UsersIcon },
  { label: 'Notifications', to: ROUTES.history, icon: BellIcon },
]

export const ADVISER_NAV = [
  { label: 'Dashboard', to: '/adviser/dashboard', icon: HomeIcon, end: true },
  { label: 'Groups', to: '/adviser/groups', icon: UsersIcon },
  { label: 'Reviews', to: '/adviser/reviews', icon: DocIcon },
  { label: 'Access Inbox', to: '/adviser/inbox', icon: BellIcon },
  { label: 'Moderation', to: '/adviser/moderation', icon: CommentIcon },
  { label: 'Panelists', to: '/adviser/panelists', icon: UsersIcon },
  { label: 'Reports', to: '/adviser/reports', icon: BookIcon },
  { label: 'Analytics', to: '/adviser/analytics', icon: FilterIcon },
  { label: 'Notifications', to: '/adviser/notifications', icon: BellIcon },
  { label: 'Profile', to: '/adviser/profile', icon: UserIcon },
]

export const PANELIST_NAV = [
  { label: 'Dashboard', to: '/panelist/dashboard', icon: HomeIcon, end: true },
  { label: 'Groups', to: '/panelist/groups', icon: UsersIcon },
  { label: 'Forum', to: '/panelist/forum', icon: CommentIcon },
  { label: 'Notifications', to: '/panelist/notifications', icon: BellIcon },
  { label: 'Profile', to: '/panelist/profile', icon: UserIcon },
]

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?'

const itemBase =
  'flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 text-[0.9375rem] transition-colors'
const logoutButton =
  'grid size-9 shrink-0 place-items-center rounded-xl border-2 border-red-400/30 text-red-300 transition hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300'

const linkCls = ({ isActive }) =>
  `${itemBase} ${
    isActive
      ? 'border-r-4 border-r-gold-edge bg-gold/10 text-gold'
      : 'text-white/75 hover:bg-white/5 hover:text-white'
  }`

const isNavActive = ({ isActive, to, pathname }) =>
  isActive || (to === ROUTES.myPapers && pathname.startsWith(ROUTES.upload))

export default function Sidebar({ user, onLogout, navItems = STUDENT_NAV, roleLabel = 'Student', showComposer = true, profileTo = ROUTES.profile }) {
  const name = user?.name ?? user?.full_name ?? 'Student'
  const { pathname } = useLocation()
  const { openComposer } = useForum()
  const onForum = pathname.startsWith(ROUTES.forum)

  return (
    <aside className="sticky top-6 hidden h-[calc(100dvh-3rem)] w-64 shrink-0 self-start flex-col overflow-hidden rounded-3xl border border-white/10 bg-panel p-6 font-display shadow-lg shadow-black/20 backdrop-blur-sm lg:flex xl:w-72">
      <div className="flex shrink-0 items-center gap-3 pb-10 pt-1">
        <Link to="/" aria-label="CORE V home" className="flex items-center gap-3">
          <Logo className="size-10 sm:size-11 shrink-0 text-gold" />
          <span className="text-2xl font-bold tracking-wide">
            CORE <span className="text-gold">V</span>
          </span>
        </Link>
        <ThemeToggle className="ml-auto" />
      </div>

      <nav className="scrollbar-none flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pb-1">
        {navItems.map(({ label, to, icon: Icon, end, disabled }) =>
          disabled ? (
            <span
              key={label}
              aria-disabled="true"
              title="Coming soon"
              className={`${itemBase} cursor-not-allowed text-white/30`}
            >
              <Icon className="size-5" />
              {label}
            </span>
          ) : (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => linkCls({ isActive: isNavActive({ isActive, to, pathname }) })}
            >
              <Icon className="size-5" />
              {label}
            </NavLink>
          )
        )}
      </nav>

      <div className="shrink-0 pt-2">
        {showComposer && onForum && (
          <button
            type="button"
            onClick={() => openComposer({})}
            className={`${itemBase} mb-8 w-full text-white/75 hover:bg-white/5 hover:text-white`}
          >
            <span className="grid size-6 place-items-center rounded-full bg-white/10">
              <PlusIcon className="size-4" />
            </span>
            Add New Post
          </button>
        )}
        <GalleryNavLink />
        <div className="mt-4 flex items-center gap-2">
          <ProfileTrigger to={profileTo} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-1 py-1 text-left transition hover:bg-white/5">
            <div className="grid size-10 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-ink">
              {initials(name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{name}</p>
              <p className="text-xs text-white/50">{roleLabel}</p>
            </div>
          </ProfileTrigger>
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
  )
}

export function MobileNav({ onOpenMenu }) {
  return (
    <div className="flex items-center justify-between font-display lg:hidden">
      <Link to="/" className="flex items-center gap-2" aria-label="CORE V home">
        <Logo className="size-10 sm:size-11 shrink-0 text-gold" />
        <span className="text-lg font-bold tracking-wide">
          CORE <span className="text-gold">V</span>
        </span>
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10"
        >
          <MenuIcon className="size-5" />
        </button>
      </div>
    </div>
  )
}

export function MobileDrawer({
  open,
  onClose,
  user,
  onLogout,
  navItems = STUDENT_NAV,
  roleLabel = 'Student',
  profileTo = ROUTES.profile,
}) {
  const closeRef = useRef(null)
  const { pathname } = useLocation()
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

  const name = user?.name ?? user?.full_name ?? 'Student'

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
        aria-label="Navigation"
        className="drawer-motion absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col overflow-hidden border-r border-white/10 bg-navy-900 p-5 shadow-2xl shadow-black/40"
      >
        <div className="flex shrink-0 items-center justify-between pb-6">
          <Link to="/" onClick={onClose} className="flex items-center gap-2" aria-label="CORE V home">
            <Logo className="size-10 sm:size-11 shrink-0 text-gold" />
            <span className="text-lg font-bold tracking-wide">
              CORE <span className="text-gold">V</span>
            </span>
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-white/80 transition hover:bg-white/10"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <nav className="scrollbar-none flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto pb-1">
          {navItems.map(({ label, to, icon: Icon, end, disabled }) =>
            disabled ? (
              <span key={label} aria-disabled="true" title="Coming soon" className={`${itemBase} cursor-not-allowed text-white/30`}>
                <Icon className="size-5" />
                {label}
              </span>
            ) : (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) => linkCls({ isActive: isNavActive({ isActive, to, pathname }) })}
              >
                <Icon className="size-5" />
                {label}
              </NavLink>
            )
          )}
        </nav>

        <div className="shrink-0 pt-2">
          <GalleryNavLink onClick={onClose} />
          <div className="mt-4 flex items-center gap-2">
            <NavLink
              to={profileTo}
              onClick={onClose}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-1 py-1 text-left transition hover:bg-white/5"
            >
              <div className="grid size-10 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-ink">
                {initials(name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="text-xs text-white/50">{roleLabel}</p>
              </div>
            </NavLink>
            <button
              type="button"
              onClick={() => {
                onClose()
                onLogout?.()
              }}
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
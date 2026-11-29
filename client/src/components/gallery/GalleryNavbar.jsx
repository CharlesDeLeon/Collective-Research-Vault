import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from '../Logo'
import useAuth from '../../context/useAuth'
import GalleryUserControls from './GalleryUserControls'
import ThemeToggle from './ThemeToggle'
import { HomeIcon } from '../dashboard/icons'
import { getRoleHome } from '../../utils/roleHome'

const LINKS = [
  { to: '/gallery', label: 'Gallery', also: '/paper' },
  { to: '/about', label: 'About' },
  { to: '/access/status', label: 'Request Status' },
]

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const navSurface =
  'inline-flex min-h-12 shrink-0 items-center rounded-full border-[0.094rem]'
const item = `inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full border-[0.094rem] px-4 text-sm transition-colors sm:px-5 sm:text-base ${focus}`
const back = `${navSurface} gap-2 whitespace-nowrap border-link/40 bg-link/5 px-4 text-sm font-medium text-link transition-colors hover:bg-link/10 sm:px-5 sm:text-base ${focus}`

export default function GalleryNavbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()

  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 sm:py-6">
      <Link to="/" aria-label="CORE V home" className="flex text-gold">
        <Logo className="size-10 sm:size-11 text-gold" />
      </Link>
      <nav
        aria-label="Main"
        className="order-last -m-1 flex w-full items-center gap-3 overflow-x-auto p-1 sm:order-none sm:w-auto"
      >
        {user && (
          <Link to={getRoleHome(user.role)} className={back}>
            <HomeIcon className="size-4" aria-hidden="true" />
            <span className="whitespace-nowrap">Dashboard</span>
          </Link>
        )}
        <div
          role="group"
          aria-label="Public pages"
          className={`${navSurface} gap-0.5 border-control-line-soft bg-surface p-0.5`}
        >
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/gallery'}
              className={({ isActive }) => {
                const on = isActive || (l.also && pathname.startsWith(l.also))
                return `${item} ${
                  on
                    ? 'border-link bg-link/10 font-semibold text-link'
                    : 'border-transparent text-fg/85 hover:bg-fg/10'
                }`
              }}
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2">
        <ThemeToggle />
        {user ? (
          <GalleryUserControls user={user} />
        ) : (
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center rounded-xl border-[0.094rem] border-link px-6 text-base font-medium text-link hover:bg-link/10 sm:px-7"
          >
            Login
          </Link>
        )}
      </div>
    </header>
  )
}

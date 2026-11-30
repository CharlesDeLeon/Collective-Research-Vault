import { Link, useLocation, useNavigate } from 'react-router-dom'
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
const dashboard = `inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-[0.094rem] border-link/40 bg-link/5 px-3.5 text-sm font-medium text-link transition-colors hover:bg-link/10 sm:px-4 ${focus}`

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
      <nav aria-label="Main" className="col-start-2 row-start-1 min-w-0 sm:w-auto">
        <RubberSegment
          items={LINKS.map((l) => l.label)}
          value={active.label}
          onChange={(label) => {
            const target = LINKS.find((l) => l.label === label)
            if (target && pathname !== target.to) navigate(target.to)
          }}
          aria-label="Public pages"
          size="lg"
          height={50}
          draggable={false}
          staticSelection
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
      <div className="col-span-2 row-start-2 flex items-center justify-end gap-2 sm:ml-auto">
        {user && (
          <Link to={getRoleHome(user.role)} className={dashboard}>
            <HomeIcon className="size-4" aria-hidden="true" />
            <span className="whitespace-nowrap">Dashboard</span>
          </Link>
        )}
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

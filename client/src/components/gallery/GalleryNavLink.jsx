import { useId } from 'react'
import { NavLink } from 'react-router-dom'
import { ROUTES } from '../dashboard/constants'
import { BookIcon } from '../dashboard/icons'

const DISTINCT = true

const base =
  'group flex w-full min-w-0 items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'
const plainLayout = 'gap-3 rounded-2xl px-4 py-3 text-left text-[0.9375rem]'
const pillLayout = 'justify-center gap-2.5 rounded-full px-5 py-2.5 text-[0.9375rem] font-semibold'
const plain = 'border border-white/10 text-white/75 hover:bg-white/5 hover:text-white'
const plainActive = 'border-r-4 border-r-gold-edge bg-gold/10 text-gold'
const pill = 'border border-white/30 bg-white/5 text-white hover:border-gold/60 hover:bg-white/10'
const pillActive = 'border border-gold/50 bg-gold/10 text-gold'

function ArrowIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export default function GalleryNavLink({ onClick }) {
  const zoneId = useId()

  if (!DISTINCT) {
    return (
      <div>
        <NavLink
          to={ROUTES.gallery}
          onClick={onClick}
          className={({ isActive }) => `${base} ${plainLayout} ${isActive ? plainActive : plain}`}
        >
          <BookIcon className="size-5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">Gallery</span>
        </NavLink>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-2 flex items-center gap-3 px-1">
        <span
          id={zoneId}
          className="text-[0.6875rem] font-semibold uppercase tracking-widest text-white/60"
        >
          Public site
        </span>
        <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
      </div>
      <NavLink
        to={ROUTES.gallery}
        onClick={onClick}
        aria-describedby={zoneId}
        className={({ isActive }) => `${base} ${pillLayout} ${isActive ? pillActive : pill}`}
      >
        <BookIcon className="size-5 shrink-0 opacity-80 transition-colors group-hover:text-gold group-hover:opacity-100 group-focus-visible:text-gold" />
        <span className="min-w-0 truncate">Open Gallery</span>
        <ArrowIcon className="size-4 shrink-0 opacity-70 transition-[transform,color,opacity] group-hover:text-gold group-hover:opacity-100 group-focus-visible:text-gold motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5" />
      </NavLink>
    </div>
  )
}

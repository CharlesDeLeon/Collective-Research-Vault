import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from '../../context/useAuth'
import { getRoleProfile } from '../../utils/roleHome'
import { initials } from '../../utils/avatarColors'
import { ChevronDownIcon, LogoutIcon, UserIcon } from '../dashboard/icons'

const focus =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'
const trigger = `inline-flex h-11 items-center gap-2.5 rounded-full border-[0.094rem] border-control-line-soft bg-surface py-0 pl-1.5 pr-1.5 text-[0.9375rem] text-fg transition-colors hover:bg-surface-hover sm:pr-3 ${focus}`
const row = `flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[0.9375rem] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus`

export default function GalleryUserControls({ user }) {
  const { logout: signOut } = useAuth()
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
      className={`relative ${open ? 'z-50' : ''}`}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={user.name ? `Account menu for ${user.name}` : 'Account menu'}
        onClick={() => setOpen((v) => !v)}
        className={trigger}
      >
        <span className="grid size-9 place-items-center rounded-full bg-avatar-bg text-sm font-bold text-avatar-fg">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-40 truncate sm:inline">{user.name}</span>
        <ChevronDownIcon className={`hidden size-4 shrink-0 text-fg/70 sm:block ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          id={panelId}
          className="popover-motion absolute right-0 top-full z-50 mt-2 w-[min(15rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border-[0.094rem] border-control-line-soft bg-modal shadow-xl"
        >
          <div className="bg-surface p-1.5">
            <p className="truncate px-3 py-2 text-sm font-semibold text-fg">{user.name}</p>
            <Link
              to={getRoleProfile(user.role)}
              onClick={() => setOpen(false)}
              className={`${row} text-fg hover:bg-surface-hover`}
            >
              <UserIcon className="size-5 shrink-0" />
              Profile
            </Link>
            <div aria-hidden="true" className="my-1.5 h-px bg-control-line-soft" />
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                signOut()
              }}
              className={`${row} text-danger-fg hover:bg-danger-bg-hover`}
            >
              <LogoutIcon className="size-5 shrink-0" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

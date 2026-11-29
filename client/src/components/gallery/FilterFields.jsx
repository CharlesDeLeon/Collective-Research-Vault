import SpringCheck from '../reactbits/SpringCheck'

const label = 'mb-1 block p-0 text-[0.8125rem] font-semibold uppercase tracking-[0.06em] text-link'

export default function FilterFields({ groups, onToggle, searches, onSearch, compact = false }) {
  return (
    <>
      {groups.map((group) => (
        <fieldset key={group.key} role="radiogroup" aria-label={group.label} className="m-0 mb-3 border-0 p-0">
          <legend className={label}>{group.label}</legend>
          {group.options.map((o) => (
            <SpringCheck
              key={o.value}
              role="radio"
              checked={o.checked}
              onChange={(next) => {
                if (next) onToggle(group.key, o.value)
              }}
              label={
                <span className="flex w-full min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 truncate">{o.value}</span>
                  <span className="shrink-0 text-[0.8125rem] text-fg-subtle">{o.count}</span>
                </span>
              }
              ariaLabel={`${o.value}, ${o.count} papers`}
              color="var(--color-link)"
              fillColor="var(--color-link)"
              checkColor="var(--color-surface)"
              boxSize={compact ? 22 : 20}
              boxRadius={6}
              fontSize={compact ? 16 : 15}
              strike="none"
              doneOpacity={1}
              className={`gallery-filter-check${compact ? ' gallery-filter-check--sheet' : ''}`}
            />
          ))}
        </fieldset>
      ))}
      <div>
        <h3 className={`${label} mb-2.5`}>Popular searches</h3>
        <div className="flex flex-wrap gap-2">
          {searches.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onSearch(value)}
              className="max-w-full min-w-0 wrap-break-word min-h-10 rounded-full border border-chip-off-line bg-chip-off-bg px-3.5 text-[0.8125rem] text-chip-off-fg transition-colors hover:bg-fg/10 sm:min-h-9"
            >
              {value}
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

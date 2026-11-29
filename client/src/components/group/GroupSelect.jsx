import WrappedSelect from '../ui/WrappedSelect'

export default function GroupSelect({
  groups = [],
  getId = (g) => g.id,
  getName = (g) => g.name,
  placeholder = 'Select group',
  ariaLabel = 'Group',
  wrapperClassName = 'mt-1',
  labelClassName = 'block text-sm font-bold uppercase tracking-wide text-link',
  ...props
}) {
  return (
    <WrappedSelect
      {...props}
      items={groups}
      getItemId={getId}
      getItemLabel={getName}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      wrapperClassName={wrapperClassName}
      labelClassName={labelClassName}
    />
  )
}

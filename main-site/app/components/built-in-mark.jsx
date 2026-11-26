export default function BuiltInMark({
  logo,
  size = 24,
  decorative = true,
  className = '',
}) {
  const viewBox = logo?.viewBox || '0 0 64 64'
  const points = logo?.points || '32,9 57.4,53 6.6,53'
  const color = logo?.color || '#3B82F6'
  const label = logo?.label || 'GeoGenViewer'

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={size}
      height={size}
      className={className}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <polygon points={points} fill={color} />
    </svg>
  )
}

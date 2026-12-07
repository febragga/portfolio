const DEFAULT_AKG_POLYGONS = [
  { points: '30.2,10.1 6,52 20.2,52 30.2,34.7', fill: 'var(--color-ink, #242627)' },
  { points: '33.8,10.1 33.8,34.7 43.8,52 58,52', fill: 'var(--color-ink, #242627)' },
  { points: '32,39.2 24.6,52 39.4,52', fill: 'var(--color-accent, #24668B)' },
]

export default function BuiltInMark({
  logo,
  size = 24,
  decorative = true,
  className = '',
}) {
  const viewBox = logo?.viewBox || '0 0 64 64'
  const label = logo?.label || 'AKG'
  const rects = Array.isArray(logo?.rects) ? logo.rects : []
  const polygons = Array.isArray(logo?.polygons) && logo.polygons.length > 0
    ? logo.polygons
    : logo?.points
      ? [{ points: logo.points, fill: logo.color || 'var(--color-accent, #24668B)' }]
      : rects.length > 0
        ? []
        : DEFAULT_AKG_POLYGONS

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={size}
      height={size}
      fill="none"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? 'true' : undefined}
    >
      {rects.map((rect, index) => (
        <rect
          key={`rect-${index}`}
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          rx={rect.rx}
          fill={rect.fill}
        />
      ))}
      {polygons.map((polygon, index) => (
        <polygon key={`poly-${index}`} points={polygon.points} fill={polygon.fill} />
      ))}
    </svg>
  )
}

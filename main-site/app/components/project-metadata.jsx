export default function ProjectMetadata({ items = [] }) {
  if (!items.length) return null

  return (
    <dl className="case-meta">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{label === 'Local' ? String(value).toUpperCase() : value}</dd>
        </div>
      ))}
    </dl>
  )
}

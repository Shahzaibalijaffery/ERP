import { Link } from 'react-router-dom'

interface StatLinkProps {
  to: string
  label: string
  value: string
}

export function StatLink({ to, label, value }: StatLinkProps) {
  return (
    <Link
      to={to}
      className="block rounded-lg border border-border bg-panel p-4 shadow-sm transition-colors hover:border-primary"
    >
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
    </Link>
  )
}

interface StatsGridProps {
  items: StatLinkProps[]
}

export function StatsGrid({ items }: StatsGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <StatLink key={item.label} {...item} />
      ))}
    </div>
  )
}

interface StatItemProps {
  label: string
  value: string
}

export function StatItem({ label, value }: StatItemProps) {
  return (
    <div className="rounded-lg border border-border bg-panel p-4 shadow-sm">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground">{value}</p>
    </div>
  )
}

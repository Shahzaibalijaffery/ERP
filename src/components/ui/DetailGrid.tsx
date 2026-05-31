interface DetailFieldProps {
  label: string
  children: React.ReactNode
}

export function DetailField({ label, children }: DetailFieldProps) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-foreground">{children}</dd>
    </div>
  )
}

interface DetailGridProps {
  children: React.ReactNode
}

export function DetailGrid({ children }: DetailGridProps) {
  return <dl className="grid gap-4 sm:grid-cols-2">{children}</dl>
}

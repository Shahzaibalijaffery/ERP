import { cn } from '@/lib/utils'

interface CardProps {
  title?: string
  children: React.ReactNode
  className?: string
}

export function Card({ title, children, className }: CardProps) {
  return (
    <section
      className={cn(
        'rounded-lg border border-border bg-panel p-6 shadow-sm',
        className,
      )}
    >
      {title && <h2 className="mb-4 text-lg font-medium text-foreground">{title}</h2>}
      {children}
    </section>
  )
}

import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'customer' | 'supplier'
}

const variants = {
  default: 'bg-accent text-foreground',
  customer: 'bg-primary/10 text-primary',
  supplier: 'bg-accent text-foreground',
} as const

export function Badge({ children, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
      )}
    >
      {children}
    </span>
  )
}

import { cn } from '@/lib/utils'

const sizes = {
  sm: 'size-4 border',
  md: 'size-6 border-2',
  lg: 'size-8 border-2',
} as const

interface SpinnerProps {
  className?: string
  size?: keyof typeof sizes
}

export function Spinner({ className, size = 'md' }: SpinnerProps) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-border border-t-primary',
        sizes[size],
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  )
}

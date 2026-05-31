import { cn } from '@/lib/utils'

type StatusVariant =
  | 'draft'
  | 'sent'
  | 'approved'
  | 'rejected'
  | 'converted'
  | 'confirmed'
  | 'partially_delivered'
  | 'completed'
  | 'cancelled'
  | 'pending'
  | 'delivered'
  | 'posted'
  | 'unpaid'
  | 'partial'
  | 'paid'

interface StatusBadgeProps {
  label: string
  variant: StatusVariant
}

const variants: Record<StatusVariant, string> = {
  draft: 'bg-accent text-muted',
  sent: 'bg-primary/10 text-primary',
  approved: 'bg-green-500/10 text-green-700 dark:text-green-400',
  rejected: 'bg-red-500/10 text-red-600',
  converted: 'bg-accent text-foreground',
  confirmed: 'bg-primary/10 text-primary',
  partially_delivered: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  completed: 'bg-green-500/10 text-green-700 dark:text-green-400',
  cancelled: 'bg-red-500/10 text-red-600',
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  delivered: 'bg-green-500/10 text-green-700 dark:text-green-400',
  posted: 'bg-green-500/10 text-green-700 dark:text-green-400',
  unpaid: 'bg-red-500/10 text-red-600',
  partial: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  paid: 'bg-green-500/10 text-green-700 dark:text-green-400',
}

export function StatusBadge({ label, variant }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        variants[variant],
      )}
    >
      {label}
    </span>
  )
}

export function getQuotationStatusVariant(status: string): StatusVariant {
  return status as StatusVariant
}

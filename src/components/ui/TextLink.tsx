import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface TextLinkProps {
  to: string
  children: React.ReactNode
  className?: string
}

export function TextLink({ to, children, className }: TextLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        'font-medium text-primary underline-offset-4 hover:underline',
        className,
      )}
    >
      {children}
    </Link>
  )
}

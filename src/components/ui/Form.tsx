import type { FormHTMLAttributes, ReactNode } from 'react'

interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  children: ReactNode
}

export function Form({ children, ...props }: FormProps) {
  return (
    <form className="flex flex-col gap-4" {...props}>
      {children}
    </form>
  )
}

interface FormErrorProps {
  message: string
}

export function FormError({ message }: FormErrorProps) {
  return <p className="text-sm text-red-500">{message}</p>
}

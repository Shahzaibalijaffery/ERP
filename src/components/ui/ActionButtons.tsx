interface ActionButtonsProps {
  children: React.ReactNode
}

export function ActionButtons({ children }: ActionButtonsProps) {
  return <div className="flex flex-wrap gap-2">{children}</div>
}

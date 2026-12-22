import { useState, type ReactNode } from 'react'

type AccordionProps = {
  title: string
  subtitle?: string
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
  className?: string
  contentClassName?: string
  rightSlot?: ReactNode
}

const Accordion = ({
  title,
  subtitle,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  children,
  className = '',
  contentClassName = '',
  rightSlot
}: AccordionProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)

  const isControlled = controlledOpen !== undefined
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen

  const handleToggle = () => {
    const next = !isOpen
    if (!isControlled) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  return (
    <div
      className={`w-full rounded border border-theme-border bg-theme-surface overflow-hidden ${className}`}
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:opacity-90 cursor-pointer"
      >
        <div className="flex flex-col min-w-0">
          <span className="font-bold text-base text-main truncate">{title}</span>
          {subtitle && (
            <span className="font-light text-sm text-theme-text-muted truncate">{subtitle}</span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}
          <svg
            className={`w-5 h-5 text-theme-text-muted transition-transform duration-300 ease-in-out ${isOpen ? 'rotate-180' : 'rotate-0'
              }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
      >
        <div className="overflow-hidden">
          <div className={`px-4 pb-4 pt-2 border-t border-theme-border ${contentClassName}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Accordion
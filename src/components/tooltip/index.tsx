import { useState } from 'react'
import { useFloating, autoUpdate, offset, flip, shift, useHover, useInteractions } from '@floating-ui/react'

export type TTooltipProps = {
  label: string;
  wFull?: boolean,
  children: React.ReactNode
  placement?: 'right' | 'left' | 'top' | 'bottom'
}

const Tooltip = ({ label, wFull, children, placement }: TTooltipProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: placement ?? 'right',
    whileElementsMounted: autoUpdate,
    middleware: [offset(8), flip(), shift()],
  })

  const hover = useHover(context, { move: false })
  const { getReferenceProps, getFloatingProps } = useInteractions([hover])

  return (
    <>
      <div ref={refs.setReference} {...getReferenceProps()} className={`p-0 m-0 ${wFull ? 'w-full' : 'w-fit'}`}>
        {children}
      </div>
      {isOpen && (
        <div
          ref={refs.setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          className="z-50 px-2.5 py-1.5 text-xs font-medium text-theme-text-invert bg-theme-main-invert border border-theme-border-subtle rounded-md shadow-lg pointer-events-none transition-colors duration-300"
        >
          {label}
        </div>
      )}
    </>
  )
}

export default Tooltip
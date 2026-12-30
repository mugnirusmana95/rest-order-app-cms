import type { ComponentProps } from 'react'
import {
  HiEye,
  HiPencil,
  HiTrash,
  HiDownload,
  HiUpload,
  HiCheck,
  HiX,
  HiCheckCircle,
  HiBan,
  HiOutlineRefresh,
} from 'react-icons/hi'
import Tooltip from '~/components/tooltip'

type TActionButtonType =
  | 'view'
  | 'edit'
  | 'delete'
  | 'export'
  | 'import'
  | 'approve'
  | 'reject'
  | 'activation'
  | 'inactivation'

type TActionButtonProps = Omit<ComponentProps<'button'>, 'type'> & {
  type: TActionButtonType
  isLoading?: boolean
  tooltip?: string
}

const actionConfig: Record<
  TActionButtonType,
  {
    label: string
    icon: React.ReactNode
    className: string
  }
> = {
  view: {
    label: 'View',
    icon: <HiEye />,
    className: 'lg:text-theme-accent lg:bg-transparent text-info bg-info-bg hover:text-info hover:bg-info-bg',
  },
  edit: {
    label: 'Edit',
    icon: <HiPencil />,
    className: 'lg:text-theme-accent lg:bg-transparent text-warning bg-warning-bg hover:text-warning hover:bg-warning-bg',
  },
  delete: {
    label: 'Delete',
    icon: <HiTrash />,
    className: 'lg:text-theme-accent lg:bg-transparent text-danger bg-danger-bg hover:text-danger hover:bg-danger-bg',
  },
  export: {
    label: 'Export',
    icon: <HiDownload />,
    className: 'lg:text-theme-accent lg:bg-transparent text-success bg-success-bg hover:text-success hover:bg-success-bg',
  },
  import: {
    label: 'Import',
    icon: <HiUpload />,
    className: 'lg:text-theme-accent lg:bg-transparent text-info bg-info-bg hover:text-info hover:bg-info-bg',
  },
  approve: {
    label: 'Approve',
    icon: <HiCheck />,
    className: 'lg:text-theme-accent lg:bg-transparent text-success bg-success-bg hover:text-success hover:bg-success-bg',
  },
  reject: {
    label: 'Reject',
    icon: <HiX />,
    className: 'lg:text-theme-accent lg:bg-transparent text-danger bg-danger-bg hover:text-danger hover:bg-danger-bg',
  },
  activation: {
    label: 'Activate',
    icon: <HiCheckCircle />,
    className: 'lg:text-theme-accent lg:bg-transparent text-success bg-success-bg hover:text-success hover:bg-success-bg',
  },
  inactivation: {
    label: 'Deactivate',
    icon: <HiBan />,
    className: 'lg:text-theme-accent lg:bg-transparent text-danger bg-danger-bg hover:text-danger hover:bg-danger-bg',
  },
}

const ActionButton = ({
  type,
  isLoading = false,
  disabled = false,
  className,
  tooltip,
  ...props
}: TActionButtonProps) => {
  const config = actionConfig[type]
  const isDisabled = disabled || isLoading

  return (
    <Tooltip key={config.label} label={tooltip ?? config.label} placement="left">
      <button
        {...props}
        type="button"
        disabled={isDisabled}
        className={`
        flex h-8 w-8 shrink-0 items-center justify-center
        rounded-md text-lg
        transition-colors duration-300
        outline-transparent
        focus-visible:ring-2 focus-visible:ring-ring
        ${config.className}
        ${isDisabled
            ? 'cursor-default opacity-40'
            : 'cursor-pointer'}
        ${className ?? ''}
      `}
      >
        {isLoading ? (
          <HiOutlineRefresh className="animate-spin" />
        ) : (
          config.icon
        )}
      </button>
    </Tooltip>
  )
}

export default ActionButton
import type { ComponentProps } from 'react'
import {
  HiEye,
  HiPencil,
  HiTrash,
  HiDownload,
  HiUpload,
  HiCheck,
  HiX,
  HiOutlineRefresh,
} from 'react-icons/hi'

type TActionButtonType =
  | 'view'
  | 'edit'
  | 'delete'
  | 'export'
  | 'import'
  | 'approve'
  | 'reject'

type TActionButtonProps = Omit<ComponentProps<'button'>, 'type'> & {
  type: TActionButtonType
  isLoading?: boolean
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
    className: 'text-theme-accent hover:text-info hover:bg-info-bg',
  },
  edit: {
    label: 'Edit',
    icon: <HiPencil />,
    className: 'text-theme-accent hover:text-warning hover:bg-warning-bg',
  },
  delete: {
    label: 'Delete',
    icon: <HiTrash />,
    className: 'text-theme-accent hover:text-danger hover:bg-danger-bg',
  },
  export: {
    label: 'Export',
    icon: <HiDownload />,
    className: 'text-theme-accent hover:text-success hover:bg-success-bg',
  },
  import: {
    label: 'Import',
    icon: <HiUpload />,
    className: 'text-theme-accent hover:text-info hover:bg-info-bg',
  },
  approve: {
    label: 'Approve',
    icon: <HiCheck />,
    className: 'text-theme-accent hover:text-success hover:bg-success-bg',
  },
  reject: {
    label: 'Reject',
    icon: <HiX />,
    className: 'text-theme-accent hover:text-danger hover:bg-danger-bg',
  },
}

const ActionButton = ({
  type,
  isLoading = false,
  disabled = false,
  className,
  ...props
}: TActionButtonProps) => {
  const config = actionConfig[type]
  const isDisabled = disabled || isLoading

  return (
    <button
      {...props}
      type="button"
      title={config.label}
      disabled={isDisabled}
      className={`
        flex h-8 w-8 shrink-0 items-center justify-center
        rounded-md text-lg
        transition-colors duration-300
        outline-none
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
  )
}

export default ActionButton
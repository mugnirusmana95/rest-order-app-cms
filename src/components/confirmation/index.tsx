
import { createPortal } from 'react-dom'
import {
  GoAlert,
  GoCheckCircle,
  GoInfo,
  GoQuestion
} from 'react-icons/go'

import Button, { type TButtonType } from '~/components/button'

type ConfirmationType = 'danger' | 'warning' | 'info' | 'success' | 'question'

type TConfirmation = {
  open: boolean
  type?: ConfirmationType
  title: string
  message: React.ReactNode
  isLoading?: boolean
  onClose?: () => void
  onConfirm?: () => void
}

const confirmationConfig = {
  danger: {
    icon: GoAlert,
    color: 'text-danger',
    buttonConfirmVariant: 'danger'
  },
  warning: {
    icon: GoAlert,
    color: 'text-warning',
    buttonConfirmVariant: 'warning'
  },
  info: {
    icon: GoInfo,
    color: 'text-info',
    buttonConfirmVariant: 'info'
  },
  success: {
    icon: GoCheckCircle,
    color: 'text-success',
    buttonConfirmVariant: 'success'
  },
  question: {
    icon: GoQuestion,
    color: 'text-theme-accent',
    buttonConfirmVariant: 'theme'
  },
}

const Confirmation = ({
  open,
  type = 'danger',
  title,
  message,
  onClose,
  onConfirm,
  isLoading
}: TConfirmation) => {
  if (!open) return null

  const config = confirmationConfig[type]
  const Icon = config.icon
  const confirmButtonVariant = config.buttonConfirmVariant as TButtonType

  return createPortal(
    <div className="fixed inset-0 z-9999 flex items-center justify-center backdrop-blur">
      <div
        className="absolute inset-0 bg-black/50 animate-backdrop-in"
        onClick={onClose}
      />

      <div className="relative z-10 animate-modal-in flex flex-col gap-4 sm:gap-5 p-4 sm:p-6 w-[calc(100vw-2rem)] max-w-md bg-theme-surface text-theme-text border border-theme-border shadow-xl rounded-lg transition-colors duration-300 items-center justify-center">
        <div>
          <Icon
            size={40}
            className={`${config.color} transition-colors duration-300`}
          />
        </div>

        <span className="font-bold text-theme-text transition-colors duration-300">
          {title}
        </span>

        <span className="text-center text-theme-text-secondary transition-colors duration-300">
          {message}
        </span>

        <div className="w-full flex flex-row gap-4 items-center justify-center">
          <Button
            label="Ya"
            isLoading={isLoading}
            disabled={isLoading}
            variant={confirmButtonVariant}
            onClick={onConfirm}
          />

          <Button
            label="Tidak"
            isLoading={isLoading}
            disabled={isLoading}
            variant="reset"
            onClick={onClose}
          />
        </div>
      </div>
    </div>,
    document.body
  )
}

export default Confirmation

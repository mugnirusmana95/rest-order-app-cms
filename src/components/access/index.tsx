import { type ReactNode } from 'react'
import { useAuthStore } from '~/stores/auth'

export type TAccessProps = {
  permissions: string | string[]
  children: ReactNode
  invert?: boolean
}

const Access = ({ permissions, children, invert = false }: TAccessProps) => {
  const auth = useAuthStore((s) => s.auth)
  const userPermissions = auth?.rolePermissions ?? []
  const isSuperadmin = auth?.role?.code === 'su'

  const hasAccess = () => {
    if (isSuperadmin) return true

    const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions]

    if (invert) {
      return requiredPermissions.every((item) => !userPermissions.includes(item))
    }

    return requiredPermissions.every((item) => userPermissions.includes(item))
  }

  if (!hasAccess()) return null

  return <>{children}</>
}

export default Access
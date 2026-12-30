import { type ReactNode } from 'react'
import { useAuthStore } from '~/stores/auth'

export type TAccessProps = {
  access: string | string[]
  children: ReactNode
}

const Access = ({ access, children }: TAccessProps) => {
  const auth = useAuthStore((s) => s.auth)
  const permissions = auth?.rolePermissions ?? []
  const isSuperadmin = auth?.role?.code === 'su'

  const hasAccess = () => {
    if (isSuperadmin) return true

    const requiredAccess = Array.isArray(access) ? access : [access]
    return requiredAccess.every((item) => permissions.includes(item))
  }

  if (!hasAccess()) return null

  return <>{children}</>
}

export default Access
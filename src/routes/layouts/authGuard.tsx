import type { ReactNode } from 'react'
import { useAuthStore } from '~/stores/auth'
import ForbiddenPage from '~/pages/auth/errors/forbidden'
type TAuthGuardProps = {
  permissions?: string | string[]
  children: ReactNode
}

const AuthGuard = ({ permissions, children }: TAuthGuardProps) => {
  const auth = useAuthStore((s) => s.auth)

  if (!permissions) {
    return <>{children}</>
  }

  let hasAllPermissions: boolean = false

  if (auth?.role?.code === 'su') {
    hasAllPermissions = true
  } else {
    const requiredPermissions = Array.isArray(permissions)
      ? permissions
      : [permissions]

    const userPermissionSet = new Set<string>(auth?.rolePermissions ?? [])

    hasAllPermissions = requiredPermissions.every((perm) =>
      userPermissionSet.has(perm)
    )
  }

  if (!hasAllPermissions) {
    return <ForbiddenPage />
  }

  return <>{children}</>
}

export default AuthGuard
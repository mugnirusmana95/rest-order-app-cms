import { type TGlobal } from '~/lib/api-types'
import { type TRolePermission } from '~/features/rolePermission/types'

export type TRole = TGlobal & {
  code: string
  name: string
  isActive: boolean
  rolePermissions?: TRolePermission[]
  rolePermission?: TRolePermission
}
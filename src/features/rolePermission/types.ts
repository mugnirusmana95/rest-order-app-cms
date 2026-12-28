import { type TGlobal } from '~/lib/api-types'
// import { type TFeature } from '~/features/feature/types'
// import { type TPermission } from '~/features/permission/types'

export type TRolePermission = TGlobal & {
  roleId: string
  featurePermissionId: string
  isActive: boolean
  featurePermission?: string
}
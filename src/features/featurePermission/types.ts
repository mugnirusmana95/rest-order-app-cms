import { type TGlobal } from '~/lib/api-types'
import { type TFeature } from '~/features/feature/types'
import { type TPermission } from '~/features/permission/types'

export type TFeaturePermission = TGlobal & {
  featureId: string
  featureActionId: string
  isActive: string
  feature?: TFeature
  featureAction?: TPermission
}
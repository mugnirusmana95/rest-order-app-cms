import { type TGlobal } from '~/lib/api-types'

type TAction = {
  code: string,
  featureActionId: string,
  isActive: boolean,
  name: string
}

export type TRolePermission = TGlobal & {
  code: string
  featureId: string
  isActive: boolean
  name: string
  actions: TAction[]
}
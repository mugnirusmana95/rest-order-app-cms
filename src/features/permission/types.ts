import { type TGlobal } from '~/lib/api-types'

export type TPermission = TGlobal & {
  code: string
  name: string
  isActive: string
}
import { type TGlobal } from '~/lib/api-types'

export type TRole = TGlobal & {
  code: string
  name: string
  isActive: boolean
}
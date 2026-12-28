import { type TGlobal } from '~/lib/api-types'

export type TFeature = TGlobal & {
  code: string
  name: string
  isActive: string
}
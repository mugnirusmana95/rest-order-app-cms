import { type TGlobal } from '~/lib/api-types'

export type TMenuMetaOption = TGlobal & {
  menuMetaId: string
  name: string
  additionalPrice: number
  sequence: number
  isActive: boolean
}
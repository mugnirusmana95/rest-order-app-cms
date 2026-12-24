import { type TGlobal } from '~/lib/api-types'
import { type TMenuMeta } from '~/features/menuMeta/types'

export type TMenuMetaOption = TGlobal & {
  menuMetaId: string
  name: string
  additionalPrice: number
  sequence: number
  isActive: boolean
  menuMeta?: TMenuMeta
}
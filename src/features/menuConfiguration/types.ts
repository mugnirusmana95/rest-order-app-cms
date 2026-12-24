import { type TGlobal } from '~/lib/api-types'
import { type TMenu } from '~/features/menu/types'
import { type TMenuMeta } from '~/features/menuMeta/types'

export type TMenuConfiguration = TGlobal & {
  menuId?: string
  menuMetaId?: string
  sequence: number
  inputType: 1 | 2
  minSelect: number
  maxSelect: number
  description?: string | null
  menu?: TMenu
  menuMeta?: TMenuMeta
}
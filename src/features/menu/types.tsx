import { type TGlobal } from '~/lib/api-types'
import { type TMenuCategory } from '~/features/menuCategory/types'
import { type TMenuConfiguration } from '~/features/menuConfiguration/types'
import { type TFile } from '~/features/file/types'

export type TMenu = TGlobal & {
  categoryId?: string
  name: string
  slug: string
  fileId?: string
  basePrice: number
  realPrice: number
  isActive: boolean
  description?: string
  menuCategory?: TMenuCategory
  file?: TFile
  menuConfigurations: TMenuConfiguration[]
}
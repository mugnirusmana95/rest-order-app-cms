import { type TGlobal } from "~/lib/api-types"
import { type TMenuMetaOption } from "~/features/menuMetaOption/types"

export type TMenuMeta = TGlobal & {
  name: string
  isActive: boolean
  menuMetaOptions: TMenuMetaOption[]
}
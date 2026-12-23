import { type TGlobal } from "~/lib/api-types"

export type TMenuMeta = TGlobal & {
  name: string
  isActive: boolean
}
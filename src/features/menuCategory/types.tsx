import { type TGlobal } from "~/lib/api-types"
import { type TFile } from "~/features/file/types"

export type TMenuCategory = TGlobal & {
  name: string
  slug: string
  fileId: string
  isActive: boolean
  description?: string
  file: TFile
}
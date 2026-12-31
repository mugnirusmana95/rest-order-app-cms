import { type TGlobal } from '~/lib/api-types'

export type TTable = TGlobal & {
  name: string
  seat?: number
  isActive: boolean
  description?: string
}
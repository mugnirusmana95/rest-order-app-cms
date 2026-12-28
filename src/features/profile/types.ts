import { type TGlobal } from '~/lib/api-types'

export type TProfile = TGlobal & {
  userId: string
  firstName: string
  middleName?: string
  lastName?: string
  fullName: string
  phoneCodeId?: string
  phoneCode?: string
  phoneNumber?: string
  address?: string
}

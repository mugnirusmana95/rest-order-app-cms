import { type TGlobal } from "~/lib/api-types";

export type TFile = TGlobal & {
  name: string
  originalFileName: string
  extension: string
  mimeType: string
  size: number
  path: string
  isActive: string
  checksun: string
  createdBy: null
}

export type TFileUrl = TFile & {
  url: string
  expiredAt: Date
}
export type TGlobal = {
  id: string
  createdAt: Date
  updatedAt: Date
  deletedAt?: Date
  isDeleted?: boolean
}

export const defaultPagination = {
  page: 1,
  limit: 10,
  totalData: 0,
  totalWithoutFilter: 0,
  totalPage: 0,
  hasPrevPage: false,
  hasNextPage: false
}

export const defaultFilter = {
  page: 1,
  limit: 10,
  search: undefined,
  menuMetaId: undefined,
  menuCategoryId: undefined,
  withoutIds: undefined,
  isActive: undefined,
  date: undefined,
  startDate: undefined,
  endDate: undefined,
  orderBy: undefined
}

export type ApiPagination = {
  page: number
  limit: number
  totalData: number
  totalWithoutFilter: number
  totalPage: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

export type PaginatedData<T> = {
  list: T[]
  pagination: ApiPagination
}

export type ApiResponse<T = null> = {
  status: number
  isSuccess: boolean
  message: string
  data: T
}

export type ApiFieldError = {
  field: string
  message: string
}

export type ApiErrorResponse = {
  status: number
  isSuccess: boolean
  message: string
  data: null
  field?: {
    object: Record<string, string>
    array: ApiFieldError[]
  }
}
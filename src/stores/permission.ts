import { defaultPagination, type ApiPagination, defaultFilter } from '~/lib/api-types'
import type { TPermission } from '~/features/permission/types'
import { createStore } from '~/lib/create-store'

type TFilter = {
  page?: number | null
  limit?: number | null
  search?: string | null
  isActive?: boolean | null,
  orderBy?: string
}

export const defaultPermissionState = {
  filter: defaultFilter,
  pagination: defaultPagination,
  data: [],
}

type PermissionState = {
  permission: {
    filter: TFilter
    pagination: ApiPagination
    data: TPermission[]
  }
  setFilter: (filter: TFilter) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TPermission[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const usePermissionStore = createStore<PermissionState>(
  (set) => ({
    permission: defaultPermissionState,
    setFilter: (filter) =>
      set(
        (state) => ({ permission: { ...state.permission, filter } }),
        undefined,
        'master/permission/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ permission: { ...state.permission, pagination } }),
        undefined,
        'master/permission/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ permission: { ...state.permission, data } }),
        undefined,
        'master/permission/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ permission: { ...state.permission, filter: defaultFilter } }),
        undefined,
        'master/permission/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ permission: { ...state.permission, pagination: defaultPagination } }),
        undefined,
        'master/permission/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ permission: { ...state.permission, data: [] } }),
        undefined,
        'master/permission/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ permission: defaultPermissionState }),
        undefined,
        'master/permission/clear-state',
      )
  }),
  {
    name: 'permissionStore',
    persist: {
      name: 'permission',
      partialize: (state) => ({ permission: state.permission }),
    },
  },
)
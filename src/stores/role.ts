import { defaultPagination, type ApiPagination, defaultFilter } from '~/lib/api-types'
import type { TRole } from '~/features/role/types'
import { createStore } from '~/lib/create-store'

type TFilter = {
  page?: number | null
  limit?: number | null
  search?: string | null
  isActive?: boolean | null,
  orderBy?: string
}

export const defaultRoleState = {
  filter: defaultFilter,
  pagination: defaultPagination,
  data: [],
}

type RoleState = {
  role: {
    filter: TFilter
    pagination: ApiPagination
    data: TRole[]
  }
  setFilter: (filter: TFilter) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TRole[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const useRoleStore = createStore<RoleState>(
  (set) => ({
    role: defaultRoleState,
    setFilter: (filter) =>
      set(
        (state) => ({ role: { ...state.role, filter } }),
        undefined,
        'master/role/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ role: { ...state.role, pagination } }),
        undefined,
        'master/role/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ role: { ...state.role, data } }),
        undefined,
        'master/role/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ role: { ...state.role, filter: defaultFilter } }),
        undefined,
        'master/role/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ role: { ...state.role, pagination: defaultPagination } }),
        undefined,
        'master/role/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ role: { ...state.role, data: [] } }),
        undefined,
        'master/role/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ role: defaultRoleState }),
        undefined,
        'master/role/clear-state',
      )
  }),
  {
    name: 'roleStore',
    persist: {
      name: 'role',
      partialize: (state) => ({ role: state.role }),
    },
  },
)
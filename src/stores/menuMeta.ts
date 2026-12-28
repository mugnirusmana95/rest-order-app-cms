import { defaultPagination, type ApiPagination, defaultFilter } from '~/lib/api-types'
import type { TMenuMeta } from '~/features/menuMeta/types'
import { createStore } from '~/lib/create-store'

type TFilter = {
  page?: number | null
  limit?: number | null
  search?: string | null
  isActive?: boolean | null,
  withoutIds?: string | null
  orderBy?: string
}

export const defaultMenuMetaState = {
  filter: defaultFilter,
  pagination: defaultPagination,
  data: [],
}

type MenuMetaState = {
  menuMeta: {
    filter: TFilter
    pagination: ApiPagination
    data: TMenuMeta[]
  }
  setFilter: (filter: TFilter) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TMenuMeta[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const useMenuMetaStore = createStore<MenuMetaState>(
  (set) => ({
    menuMeta: defaultMenuMetaState,
    setFilter: (filter) =>
      set(
        (state) => ({ menuMeta: { ...state.menuMeta, filter } }),
        undefined,
        'master/menu-meta/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ menuMeta: { ...state.menuMeta, pagination } }),
        undefined,
        'master/menu-meta/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ menuMeta: { ...state.menuMeta, data } }),
        undefined,
        'master/menu-meta/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ menuMeta: { ...state.menuMeta, filter: defaultFilter } }),
        undefined,
        'master/menu-meta/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ menuMeta: { ...state.menuMeta, pagination: defaultPagination } }),
        undefined,
        'master/menu-meta/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ menuMeta: { ...state.menuMeta, data: [] } }),
        undefined,
        'master/menu-meta/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ menuMeta: defaultMenuMetaState }),
        undefined,
        'master/menu-meta/clear-state',
      )
  }),
  {
    name: 'menuMetaStore',
    persist: {
      name: 'menuMeta',
      partialize: (state) => ({ menuMeta: state.menuMeta }),
    },
  },
)
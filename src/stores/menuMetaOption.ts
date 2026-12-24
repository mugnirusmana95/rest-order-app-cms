import { defaultPagination, type ApiPagination } from '~/lib/api-types'
import type { TMenuMetaOption } from '~/features/menuMetaOption/types'
import { createStore } from '~/lib/create-store'

type TFilter = {
  page?: number | null
  limit?: number | null
  search?: string | null
  isActive?: boolean | null,
  orderBy?: string
}

export const defaultFilterMenuMetaOption = {
  page: 1,
  limit: 10,
  search: undefined,
  isActive: undefined,
  orderBy: undefined
}

export const defaultMenuMetaOptionState = {
  filter: defaultFilterMenuMetaOption,
  pagination: defaultPagination,
  data: [],
}

type MenuMetaOptionState = {
  menuMetaOption: {
    filter: TFilter
    pagination: ApiPagination
    data: TMenuMetaOption[]
  }
  setFilter: (filter: TFilter) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TMenuMetaOption[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const useMenuMetaOptionStore = createStore<MenuMetaOptionState>(
  (set) => ({
    menuMetaOption: defaultMenuMetaOptionState,
    setFilter: (filter) =>
      set(
        (state) => ({ menuMetaOption: { ...state.menuMetaOption, filter } }),
        undefined,
        'master/menu-metaOption-option/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ menuMetaOption: { ...state.menuMetaOption, pagination } }),
        undefined,
        'master/menu-metaOption-option/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ menuMetaOption: { ...state.menuMetaOption, data } }),
        undefined,
        'master/menu-metaOption-option/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ menuMetaOption: { ...state.menuMetaOption, filter: defaultFilterMenuMetaOption } }),
        undefined,
        'master/menu-metaOption-option/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ menuMetaOption: { ...state.menuMetaOption, pagination: defaultPagination } }),
        undefined,
        'master/menu-metaOption-option/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ menuMetaOption: { ...state.menuMetaOption, data: [] } }),
        undefined,
        'master/menu-metaOption-option/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ menuMetaOption: defaultMenuMetaOptionState }),
        undefined,
        'master/menu-metaOption-option/clear-state',
      )
  }),
  {
    name: 'menuMetaOptionStore',
    persist: {
      name: 'menuMetaOption',
      partialize: (state) => ({ menuMetaOption: state.menuMetaOption }),
    },
  },
)
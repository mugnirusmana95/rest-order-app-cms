import { defaultPagination, type ApiPagination } from '~/lib/api-types'
import type { TMenu } from '~/features/menu/types'
import { createStore } from '~/lib/create-store'

type TFilter = {
  page?: number | null
  limit?: number | null
  search?: string | null
  menuCategoryId?: {
    id?: string | null
    name?: string | null
  } | null
  isActive?: boolean | null
  orderBy?: string
}

export const defaultFilterMenuConfiguration = {
  page: 1,
  limit: 10,
  search: undefined,
  isActive: undefined,
  orderBy: undefined
}

export const defaultMenuConfigurationState = {
  filter: defaultFilterMenuConfiguration,
  pagination: defaultPagination,
  data: [],
}

type MenuConfigurationState = {
  menuConfiguration: {
    filter: TFilter
    pagination: ApiPagination
    data: TMenu[]
  }
  setFilter: (filter: TFilter) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TMenu[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const useMenuConfigurationStore = createStore<MenuConfigurationState>(
  (set) => ({
    menuConfiguration: defaultMenuConfigurationState,
    setFilter: (filter) =>
      set(
        (state) => ({ menuConfiguration: { ...state.menuConfiguration, filter } }),
        undefined,
        'master/menu-configuration/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ menuConfiguration: { ...state.menuConfiguration, pagination } }),
        undefined,
        'master/menu-configuration/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ menuConfiguration: { ...state.menuConfiguration, data } }),
        undefined,
        'master/menu-configuration/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ menuConfiguration: { ...state.menuConfiguration, filter: defaultFilterMenuConfiguration } }),
        undefined,
        'master/menu-configuration/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ menuConfiguration: { ...state.menuConfiguration, pagination: defaultPagination } }),
        undefined,
        'master/menu-configuration/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ menuConfiguration: { ...state.menuConfiguration, data: [] } }),
        undefined,
        'master/menu-configuration/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ menuConfiguration: defaultMenuConfigurationState }),
        undefined,
        'master/menu-configuration/clear-state',
      )
  }),
  {
    name: 'menuConfigurationStore',
    persist: {
      name: 'menuConfiguration',
      partialize: (state) => ({ menuConfiguration: state.menuConfiguration }),
    },
  },
)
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
  isActive?: boolean | null,
  orderBy?: string
}

export const defaultFilterMenu = {
  page: 1,
  limit: 10,
  search: undefined,
  isActive: undefined,
  orderBy: undefined
}

export const defaultMenuState = {
  filter: defaultFilterMenu,
  pagination: defaultPagination,
  data: [],
}

type MenuState = {
  menu: {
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

export const useMenuStore = createStore<MenuState>(
  (set) => ({
    menu: defaultMenuState,
    setFilter: (filter) =>
      set(
        (state) => ({ menu: { ...state.menu, filter } }),
        undefined,
        'master/menu-category/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ menu: { ...state.menu, pagination } }),
        undefined,
        'master/menu-category/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ menu: { ...state.menu, data } }),
        undefined,
        'master/menu-category/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ menu: { ...state.menu, filter: defaultFilterMenu } }),
        undefined,
        'master/menu-category/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ menu: { ...state.menu, pagination: defaultPagination } }),
        undefined,
        'master/menu-category/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ menu: { ...state.menu, data: [] } }),
        undefined,
        'master/menu-category/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ menu: defaultMenuState }),
        undefined,
        'master/menu-category/clear-state',
      )
  }),
  {
    name: 'menuStore',
    persist: {
      name: 'menu',
      partialize: (state) => ({ menu: state.menu }),
    },
  },
)
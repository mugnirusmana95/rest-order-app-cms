import { defaultPagination, type ApiPagination } from '~/lib/api-types'
import type { TMenuCategory } from '~/features/menuCategory/types'
import { createStore } from '~/lib/create-store'

type TFilter = {
  page?: number | null
  limit?: number | null
  search?: string | null
  isActive?: boolean | null,
  orderBy?: string
}

export const defaultFilterMenuCategory = {
  page: 1,
  limit: 10,
  search: undefined,
  isActive: undefined,
  orderBy: undefined
}

export const defaultMenuCategoryState = {
  filter: defaultFilterMenuCategory,
  pagination: defaultPagination,
  data: [],
}

type MenuCategoryState = {
  menuCategory: {
    filter: TFilter
    pagination: ApiPagination
    data: TMenuCategory[]
  }
  setFilter: (filter: TFilter) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TMenuCategory[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const useMenuCategoryStore = createStore<MenuCategoryState>(
  (set) => ({
    menuCategory: defaultMenuCategoryState,
    setFilter: (filter) =>
      set(
        (state) => ({ menuCategory: { ...state.menuCategory, filter } }),
        undefined,
        'master/menu-category/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ menuCategory: { ...state.menuCategory, pagination } }),
        undefined,
        'master/menu-category/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ menuCategory: { ...state.menuCategory, data } }),
        undefined,
        'master/menu-category/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ menuCategory: { ...state.menuCategory, filter: defaultFilterMenuCategory } }),
        undefined,
        'master/menu-category/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ menuCategory: { ...state.menuCategory, pagination: defaultPagination } }),
        undefined,
        'master/menu-category/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ menuCategory: { ...state.menuCategory, data: [] } }),
        undefined,
        'master/menu-category/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ menuCategory: defaultMenuCategoryState }),
        undefined,
        'master/menu-category/clear-state',
      )
  }),
  {
    name: 'menuCategoryStore',
    persist: {
      name: 'menuCategory',
      partialize: (state) => ({ menuCategory: state.menuCategory }),
    },
  },
)
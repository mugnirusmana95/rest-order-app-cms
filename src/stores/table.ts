import { defaultPagination, type ApiPagination, defaultFilter } from '~/lib/api-types'
import { type TFilterSchema } from '~/validators/global'
import type { TTable } from '~/features/table/types'
import { createStore } from '~/lib/create-store'

export const defaultTableState = {
  filter: defaultFilter,
  pagination: defaultPagination,
  data: [],
}

type TableState = {
  table: {
    filter: TFilterSchema
    pagination: ApiPagination
    data: TTable[]
  }
  setFilter: (filter: TFilterSchema) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TTable[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const useTableStore = createStore<TableState>(
  (set) => ({
    table: defaultTableState,
    setFilter: (filter) =>
      set(
        (state) => ({ table: { ...state.table, filter } }),
        undefined,
        'master/table/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ table: { ...state.table, pagination } }),
        undefined,
        'master/table/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ table: { ...state.table, data } }),
        undefined,
        'master/table/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ table: { ...state.table, filter: defaultFilter } }),
        undefined,
        'master/table/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ table: { ...state.table, pagination: defaultPagination } }),
        undefined,
        'master/table/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ table: { ...state.table, data: [] } }),
        undefined,
        'master/table/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ table: defaultTableState }),
        undefined,
        'master/table/clear-state',
      )
  }),
  {
    name: 'tableStore',
    persist: {
      name: 'table',
      partialize: (state) => ({ table: state.table }),
    },
  },
)
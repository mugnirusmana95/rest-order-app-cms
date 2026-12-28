import { defaultPagination, type ApiPagination } from '~/lib/api-types'
import type { TFeature } from '~/features/feature/types'
import { createStore } from '~/lib/create-store'

type TFilter = {
  page?: number | null
  limit?: number | null
  search?: string | null
  isActive?: boolean | null,
  orderBy?: string
}

export const defaultFilterfeature = {
  page: 1,
  limit: 10,
  search: undefined,
  isActive: undefined,
  orderBy: undefined
}

export const defaultFeatureState = {
  filter: defaultFilterfeature,
  pagination: defaultPagination,
  data: [],
}

type FeatureState = {
  feature: {
    filter: TFilter
    pagination: ApiPagination
    data: TFeature[]
  }
  setFilter: (filter: TFilter) => void
  setPagination: (pagination: ApiPagination) => void
  setData: (data: TFeature[]) => void
  clearFilter: () => void
  clearPagination: () => void
  clearData: () => void
  clearState: () => void
}

export const useFeatureStore = createStore<FeatureState>(
  (set) => ({
    feature: defaultFeatureState,
    setFilter: (filter) =>
      set(
        (state) => ({ feature: { ...state.feature, filter } }),
        undefined,
        'master/feature/set-filter',
      ),
    setPagination: (pagination) =>
      set(
        (state) => ({ feature: { ...state.feature, pagination } }),
        undefined,
        'master/feature/set-filter'
      ),
    setData: (data) =>
      set(
        (state) => ({ feature: { ...state.feature, data } }),
        undefined,
        'master/feature/set-data',
      ),
    clearFilter: () =>
      set(
        (state) => ({ feature: { ...state.feature, filter: defaultFilterfeature } }),
        undefined,
        'master/feature/clear-filter',
      ),
    clearPagination: () =>
      set(
        (state) => ({ feature: { ...state.feature, pagination: defaultPagination } }),
        undefined,
        'master/feature/clear-pagination',
      ),
    clearData: () =>
      set(
        (state) => ({ feature: { ...state.feature, data: [] } }),
        undefined,
        'master/feature/clear-data',
      ),
    clearState: () =>
      set(
        () => ({ feature: defaultFeatureState }),
        undefined,
        'master/feature/clear-state',
      )
  }),
  {
    name: 'featureStore',
    persist: {
      name: 'feature',
      partialize: (state) => ({ feature: state.feature }),
    },
  },
)
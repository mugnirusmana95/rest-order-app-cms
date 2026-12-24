import { useMemo } from 'react'

import Button from '~/components/button'
import FormCheckbox from '~/components/formCheckbox'
import FormSelect from '~/components/formSelect'
import { useTranslation } from '~/hooks/useTranslation'

import { IoTriangle, IoReloadOutline } from 'react-icons/io5'

type TSort = {
  column: string
  value: 'ASC' | 'DESC'
}

export type TSortInput = {
  column: string
  value?: 'ASC' | 'DESC' | null
}

type TSortIconProps = {
  value?: 'ASC' | 'DESC'
  order?: number
}

type TCell = {
  label?: string
  width?: string
  sortable?: boolean
  sortValue?: 'ASC' | 'DESC'
  sortOrder?: number
  onSort?: () => void
  className?: string
  children: React.ReactNode
}

export type TColumn<T> = {
  id: string
  header: string
  value: string
  sortable?: boolean
  sortColumn?: string | null
  width?: {
    value: number
    type: 'px' | '%' | 'rem'
  }
  customRender?: (row: T) => React.ReactNode
}

type TChecked = {
  uniqueKey: string
  list: string[]
}

type TPagination = {
  checkedData?: TChecked
  onChecked?: (uniqueKey: string[]) => void
  page: number
  limit: number
  totalData: number
  totalPage: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

type TTable<T> = {
  withIncrement?: boolean
  withCheckbox?: boolean
  withFooter?: boolean
  checkedData?: TChecked
  onChecked?: (rows: T[], checked: boolean) => void
  columns: TColumn<T>[]
  actionColumn?: (row: T, index: number) => React.ReactNode
  actionHeader?: string
  data: T[]
  pagination?: TPagination
  defaultSort?: TSortInput[]
  onSortChange?: (sort: TSort[]) => void
  onPageChange?: (page: number) => void
  onLimitChange?: (limit: number) => void
  isLoading?: boolean
  disabled?: boolean
  loadingText?: string
}

const normalizePath = (path: string) => path.replace(/\?\./g, '.')

const getValue = (row: any, path: string) =>
  normalizePath(path)
    .split('.')
    .reduce((acc, key) => acc?.[key], row)

const getSortKey = <T,>(col: TColumn<T>) =>
  col.sortColumn || normalizePath(col.value)

const cell =
  'flex flex-col items-start gap-3 px-4 py-2 border-b border-theme-border last:border-b-0 transition-colors duration-300 ' +
  'lg:table-cell lg:border-b lg:last:border-b lg:border-r lg:border-theme-border lg:last:border-r-0 lg:whitespace-nowrap lg:align-top'

const cellRow =
  'flex flex-row items-center gap-3 px-4 py-2 border-b border-theme-border last:border-b-0 transition-colors duration-300 ' +
  'lg:table-cell lg:border-b lg:last:border-b lg:border-r lg:border-theme-border lg:last:border-r-0 lg:whitespace-nowrap lg:align-top'

const cellRowEnd =
  'flex flex-row items-end gap-3 px-4 py-2 border-b border-theme-border last:border-b-0 transition-colors duration-300 ' +
  'lg:table-cell lg:border-b lg:last:border-b lg:border-r lg:border-theme-border lg:last:border-r-0 lg:whitespace-nowrap lg:align-top'

// Garis kiri (border-l) dan bawah (border-b) dibuat lewat shadow inset agar tidak pernah hilang saat sticky
const stickyActionHeader =
  'lg:sticky lg:right-0 lg:z-20 lg:bg-theme-main-invert dark:lg:bg-theme-secondary ' +
  'lg:border-l lg:border-b lg:border-r-0 lg:border-theme-border ' +
  'lg:shadow-[inset_1px_0_0_0_var(--color-theme-border),inset_0_-1px_0_0_var(--color-theme-border),-4px_0_8px_-4px_rgba(0,0,0,0.2)]'

const stickyActionCell =
  'lg:sticky lg:right-0 lg:z-10 lg:bg-theme-surface lg:group-hover:bg-theme-hover ' +
  'lg:border-l lg:border-b lg:border-r-0 lg:border-theme-border ' +
  'lg:shadow-[inset_1px_0_0_0_var(--color-theme-border),inset_0_-1px_0_0_var(--color-theme-border),-4px_0_8px_-4px_rgba(0,0,0,0.2)]'

const SortIcon = ({ value, order }: TSortIconProps) => (
  <span className="flex items-center gap-1.5 shrink-0">
    <span className="flex flex-col items-center justify-center gap-0.5">
      <IoTriangle
        size={8}
        className={`transition-colors duration-300 ${value === 'ASC' ? '' : 'text-theme-text-muted/20'}`}
      />

      <IoTriangle
        size={8}
        className={`rotate-180 transition-colors duration-300 ${value === 'DESC' ? '' : 'text-theme-text-muted/20'
          }`}
      />
    </span>

    {order !== undefined && (
      <span className="text-[10px] font-semibold transition-colors duration-300">
        {order}
      </span>
    )}
  </span>
)

const Table = <T extends Record<string, any>>({
  withIncrement = false,
  withCheckbox = false,
  withFooter = false,
  checkedData,
  defaultSort,
  onChecked,
  columns,
  actionColumn,
  actionHeader = 'Action',
  data,
  pagination,
  onSortChange,
  onPageChange,
  onLimitChange,
  isLoading = false,
  disabled = false,
  loadingText = undefined,
}: TTable<T>) => {
  const { t } = useTranslation()

  const sort = useMemo(() => {
    return (defaultSort ?? [])
      .filter(
        (item) =>
          (item.value === 'ASC' || item.value === 'DESC') &&
          columns.some((col) => getSortKey(col) === item.column && col.sortable)
      )
      .map((item) => ({
        column: item.column,
        value: item.value as 'ASC' | 'DESC',
      }))
  }, [defaultSort, columns])

  const handleSort = (col: TColumn<T>) => {
    const sortKey = getSortKey(col)
    const currentSort = sort.find((item) => item.column === sortKey)

    let nextSort: TSort[]

    if (!currentSort) {
      nextSort = [...sort, { column: sortKey, value: 'ASC' }]
    } else if (currentSort.value === 'ASC') {
      nextSort = sort.map((item) =>
        item.column === sortKey
          ? { ...item, value: 'DESC' }
          : item
      )
    } else {
      nextSort = sort.filter((item) => item.column !== sortKey)
    }

    onSortChange?.(nextSort)
  }

  const uniqueKey = checkedData?.uniqueKey ?? 'id'
  const checkedSet = new Set(checkedData?.list ?? [])

  const gridCols = data.length === 1 ? 'md:grid-cols-1' : 'md:grid-cols-2'

  const getId = (row: T) => String(row[uniqueKey])
  const isChecked = (row: T) => checkedSet.has(getId(row))

  const isAllChecked = data.length > 0 && data.every(isChecked)

  const toggleAll = () => onChecked?.(data, !isAllChecked)
  const toggleRow = (row: T) => onChecked?.([row], !isChecked(row))

  const getWidth = (col: TColumn<T>) =>
    col.width ? `${col.width.value}${col.width.type}` : undefined

  const getNumber = (index: number) =>
    pagination ? (pagination.page - 1) * pagination.limit + index + 1 : index + 1

  const getRange = () => {
    if (!pagination || pagination.totalData === 0) return { from: 0, to: 0 }
    const from = (pagination.page - 1) * pagination.limit + 1
    const to = Math.min(pagination.page * pagination.limit, pagination.totalData)
    return { from, to }
  }

  const getPages = useMemo(() => {
    if (pagination?.page && pagination?.totalPage) {
      const { totalPage } = pagination
      const pages = []

      for (let i = 1; i <= totalPage; i++) {
        pages.push({
          value: Number(i),
          label: String(i)
        })
      }

      return pages
    }

    return []
  }, [pagination])

  const limitValue = useMemo(() => {
    if (pagination?.limit) {
      return pagination.limit
    }
    return null
  }, [pagination])

  const pageValue = useMemo(() => {
    if (pagination?.page) {
      return pagination.page
    }
    return null
  }, [pagination])

  const renderHeaderData = () =>
    columns.map((col) => {
      const sortKey = getSortKey(col)
      const sortIndex = sort.findIndex((item) => item.column === sortKey)
      const currentSort = sort[sortIndex]

      return (
        <div
          key={col.id}
          className={cell}
          style={{ width: getWidth(col) }}
        >
          {col.sortable ? (
            <button
              type="button"
              onClick={() => handleSort(col)}
              disabled={disabled}
              className="w-full flex items-center justify-between gap-2 cursor-pointer select-none"
            >
              <span>{col.header}</span>

              <SortIcon
                value={currentSort?.value}
                order={currentSort ? sortIndex + 1 : undefined}
              />
            </button>
          ) : (
            col.header
          )}
        </div>
      )
    })

  const renderHeader = () => {
    return (
      <div className="table-row">
        {withIncrement && (
          <div className={`${cell} lg:w-px`}>
            <div className="w-full h-full flex items-center justify-center">
              No
            </div>
          </div>
        )}

        {withCheckbox && (
          <div className={`${cellRow} lg:w-px`}>
            <div className="w-full flex items-center justify-center">
              <FormCheckbox
                disabled={disabled}
                checked={isAllChecked}
                onChange={toggleAll}
              />
            </div>
          </div>
        )}

        {renderHeaderData()}

        {actionColumn && (
          <div className={`${cellRowEnd} lg:w-px ${stickyActionHeader}`}>
            <div className="w-full flex items-center justify-center">
              {actionHeader}
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderRows = () =>
    data.map((row, index) => (
      <div
        key={`table-${index}`}
        className="group flex flex-col overflow-hidden rounded-lg border border-theme-border bg-theme-surface text-theme-text hover:bg-theme-hover transition-colors duration-300 lg:table-row lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:hover:bg-theme-hover"
      >
        {withIncrement && (
          <Cell label="No" width="1px">
            <div className="flex justify-center">
              {getNumber(index)}
            </div>
          </Cell>
        )}

        {withCheckbox && (
          <Cell label="Select" width="1px">
            <div className="flex justify-center">
              <FormCheckbox
                disabled={disabled}
                checked={isChecked(row)}
                onChange={() => toggleRow(row)}
              />
            </div>
          </Cell>
        )}

        {columns.map((col) => {
          const value = getValue(row, col.value)
          const sortKey = getSortKey(col)
          const sortIndex = sort.findIndex((item) => item.column === sortKey)
          const currentSort = sort[sortIndex]

          return (
            <Cell
              key={col.id}
              label={col.header}
              width={getWidth(col)}
              sortable={col.sortable}
              sortValue={currentSort?.value}
              sortOrder={currentSort ? sortIndex + 1 : undefined}
              onSort={() => handleSort(col)}
            >
              <div className="w-full min-w-0 text-left break-all sm:wrap-break-word lg:w-auto lg:break-normal">
                {col.customRender
                  ? col.customRender(row)
                  : value}
              </div>
            </Cell>
          )
        })}

        {actionColumn && (
          <Cell width="1px" className={stickyActionCell}>
            <div className="w-fit flex flex-row flex-wrap lg:flex-nowrap justify-end gap-1">
              {actionColumn(row, index)}
            </div>
          </Cell>
        )}
      </div>
    ))

  const renderPagination = () => {
    if (pagination) {
      const { from, to } = getRange()

      return (
        <div className="flex flex-col lg:flex-row items-start justify-between py-3 text-xs sm:text-sm text-theme-text-secondary transition-colors duration-300 gap-3">
          <span className="w-full lg:w-fit flex flex-row justify-center lg:justify-start">
            {t('info', { type: 'components', target: 'table', params: { from, to, total: pagination.totalData } })}
          </span>

          <div className="w-full lg:w-fit flex flex-col sm:flex-wrap items-center lg:items-end justify-center lg:justify-end gap-2.5 sm:gap-4">
            <div className="flex flex-row gap-1.5 items-center justify-center">
              <span>{t('select', { type: 'components', target: 'table' })}</span>

              <div className="min-w-22 w-22 sm:min-w-25 sm:w-25">
                <FormSelect
                  options={[
                    { value: 10, label: '10' },
                    { value: 20, label: '20' },
                    { value: 30, label: '30' },
                    { value: 40, label: '40' },
                    { value: 50, label: '50' },
                    { value: 60, label: '60' },
                    { value: 70, label: '70' },
                    { value: 80, label: '80' },
                    { value: 90, label: '90' },
                    { value: 100, label: '100' },
                  ]}
                  optionPosition="top"
                  value={limitValue}
                  onChange={(value) => {
                    const parseValue = Number(value)
                    onLimitChange?.(parseValue)
                  }}
                  searchable
                />
              </div>

              <span>{t('rowData', { type: 'components', target: 'table' })}</span>
            </div>

            <div className="flex flex-row gap-1.5 items-center justify-center">
              <span>{t('page', { type: 'components', target: 'table' })}</span>

              <div className="min-w-22 w-22 sm:min-w-25 sm:w-25">
                <FormSelect
                  options={getPages}
                  optionPosition="top"
                  value={pageValue}
                  onChange={(value) => {
                    const parseValue = Number(value)
                    onPageChange?.(parseValue)
                  }}
                  searchable
                />
              </div>

              <span>{t('of', { type: 'components', target: 'table' })} {pagination.totalPage} {t('pages', { type: 'components', target: 'table' })}</span>
            </div>

            <div className="w-fit flex flex-row gap-5 justify-end items-end">
              <Button
                label={t("prevPage", { type: "components", target: "table" })}
                isLoading={isLoading}
                disabled={isLoading || pageValue === 1}
                onClick={() => onPageChange?.(Number(pageValue) - 1)}
              />
              <Button
                label={t("nextPage", { type: "components", target: "table" })}
                isLoading={isLoading}
                disabled={isLoading || pageValue === pagination?.totalPage}
                onClick={() => onPageChange?.(Number(pageValue) + 1)}
              />
            </div>
          </div>
        </div>
      )
    }

    return null
  }

  const Cell = ({
    label,
    width,
    sortable,
    sortValue,
    sortOrder,
    onSort,
    className = '',
    children,
  }: TCell) => (
    <div
      className={`${!label || label === 'Select' || label === 'No' ? cellRow : cell} ${label ? 'justify-between' : 'justify-end'} ${width ? 'lg:w-(--col-w)' : ''} ${className}`}
      style={width ? ({ '--col-w': width } as React.CSSProperties) : undefined}
    >
      {label && (
        sortable ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onSort}
            className="w-full shrink-0 flex items-center justify-between gap-1.5 font-semibold text-theme-text-muted hover:text-theme-text transition-colors duration-300 cursor-pointer select-none lg:hidden"
          >
            <span>{label}</span>
            <SortIcon value={sortValue} order={sortOrder} />
          </button>
        ) : (
          <span className="shrink-0 font-semibold text-theme-text-muted transition-colors duration-300 lg:hidden">
            {label}
          </span>
        )
      )}

      {children}
    </div>
  )

  return (
    <div className={`w-full max-w-full relative ${disabled ? 'pointer-events-none' : ''}`}>
      <div className="overflow-x-auto no-scrollbar lg:border lg:border-theme-border lg:rounded-lg">
        <div
          className={`grid grid-cols-1 gap-3 ${gridCols} lg:table lg:w-full lg:border-separate lg:border-spacing-0 transition-colors duration-300`}
        >
          <div className="hidden lg:table-header-group bg-theme-main-invert dark:bg-theme-secondary text-theme-text-invert dark:text-theme-text font-semibold transition-colors duration-300">
            {renderHeader()}
          </div>

          <div className="contents lg:table-row-group">
            {renderRows()}
          </div>

          {withFooter && (
            <div className="hidden lg:table-header-group bg-theme-main-invert dark:bg-theme-secondary text-theme-text-invert dark:text-theme-text font-semibold transition-colors duration-300">
              {renderHeader()}
            </div>
          )}
        </div>
      </div>

      {data.length === 0 && (
        <div className="py-6 text-center text-theme-text-muted transition-colors duration-300">
          No data available
        </div>
      )}

      {renderPagination()}

      {isLoading && (
        <div className="w-full h-full absolute top-0 left-0 z-30 rounded-lg backdrop-blur-sm bg-theme-surface/50 flex flex-row gap-2 items-center justify-center text-theme-text transition-colors duration-300">
          <IoReloadOutline className="animate-spin" />
          <span>{loadingText ?? 'Loading...'}</span>
        </div>
      )}
    </div>
  )
}

export default Table
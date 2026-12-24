import { useLayoutEffect, useMemo, useRef, useState } from 'react'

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

type TAlignment = {
  vertical?: 'top' | 'middle' | 'bottom'
  horizontal?: 'left' | 'middle' | 'right'
}

type TColumnAlignment = {
  header?: TAlignment
  content?: TAlignment
}

type TCell = {
  label?: string
  width?: string
  alignment?: TAlignment
  sortable?: boolean
  sortValue?: 'ASC' | 'DESC'
  sortOrder?: number
  onSort?: () => void
  className?: string
  style?: React.CSSProperties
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
  sticky?: 'left' | 'right'
  alignment?: TColumnAlignment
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
  totalWithoutFilter: number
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

const INCREMENT_KEY = '__table_increment__'
const CHECKBOX_KEY = '__table_checkbox__'
const ACTION_KEY = '__table_action__'

const DEFAULT_HEADER_ALIGNMENT: Required<TAlignment> = {
  vertical: 'top',
  horizontal: 'middle',
}

const DEFAULT_CONTENT_ALIGNMENT: Required<TAlignment> = {
  vertical: 'top',
  horizontal: 'left',
}

const normalizePath = (path: string) => path.replace(/\?\./g, '.')

const getValue = (row: any, path: string) =>
  normalizePath(path)
    .split('.')
    .reduce((acc, key) => acc?.[key], row)

const getSortKey = <T,>(col: TColumn<T>) =>
  col.sortColumn || normalizePath(col.value)

const verticalAlignClass: Record<NonNullable<TAlignment['vertical']>, string> = {
  top: 'lg:align-top',
  middle: 'lg:align-middle',
  bottom: 'lg:align-bottom',
}

const horizontalAlignClass: Record<NonNullable<TAlignment['horizontal']>, string> = {
  left: 'lg:text-left',
  middle: 'lg:text-center',
  right: 'lg:text-right',
}

const flexJustifyClass: Record<NonNullable<TAlignment['horizontal']>, string> = {
  left: 'lg:justify-start',
  middle: 'lg:justify-center',
  right: 'lg:justify-end',
}

const getVerticalClass = (
  alignment: TAlignment | undefined,
  fallback: Required<TAlignment>['vertical'] = 'top'
) => verticalAlignClass[alignment?.vertical ?? fallback]

const getHorizontalClass = (
  alignment: TAlignment | undefined,
  fallback: Required<TAlignment>['horizontal'] = 'left'
) => horizontalAlignClass[alignment?.horizontal ?? fallback]

const getJustifyClass = (
  alignment: TAlignment | undefined,
  fallback: Required<TAlignment>['horizontal'] = 'left'
) => flexJustifyClass[alignment?.horizontal ?? fallback]

const cell =
  'flex flex-col items-start gap-3 px-4 py-2 border-b border-theme-border last:border-b-0 transition-colors duration-300 ' +
  'lg:table-cell lg:border-b lg:border-r lg:border-theme-border lg:last:border-r-0 lg:whitespace-nowrap'

const cellRow =
  'flex flex-row items-center gap-3 px-4 py-2 border-b border-theme-border last:border-b-0 transition-colors duration-300 ' +
  'lg:table-cell lg:border-b lg:border-r lg:border-theme-border lg:last:border-r-0 lg:whitespace-nowrap'

const cellRowEnd =
  'flex flex-row items-end gap-3 px-4 py-2 border-b border-theme-border last:border-b-0 transition-colors duration-300 ' +
  'lg:table-cell lg:border-b lg:border-r lg:border-theme-border lg:last:border-r-0 lg:whitespace-nowrap'

const stickyLeftHeaderBase =
  'lg:sticky lg:z-20 lg:bg-theme-main-invert dark:lg:bg-theme-secondary ' +
  'lg:border-l-0 lg:border-b lg:border-r lg:border-theme-border'

const stickyLeftCellBase =
  'lg:sticky lg:z-20 lg:bg-theme-surface lg:group-hover:bg-theme-hover ' +
  'lg:border-l-0 lg:border-r lg:border-theme-border'

const stickyRightHeaderBase =
  'lg:sticky lg:z-20 lg:bg-theme-main-invert dark:lg:bg-theme-secondary ' +
  'lg:border-l lg:border-b lg:last:border-b lg:border-r-0 lg:border-theme-border'

const stickyRightCellBase =
  'lg:sticky lg:z-20 lg:bg-theme-surface lg:group-hover:bg-theme-hover ' +
  'lg:border-l lg:border-r-0 lg:border-theme-border'

const SortIcon = ({ value, order }: TSortIconProps) => (
  <span className="flex items-center gap-1.5 shrink-0">
    <span className="flex flex-col items-center justify-center gap-0.5">
      <IoTriangle
        size={8}
        className={`transition-colors duration-300 ${value === 'ASC' ? '' : 'text-theme-text-muted/20'}`}
      />

      <IoTriangle
        size={8}
        className={`rotate-180 transition-colors duration-300 ${value === 'DESC' ? '' : 'text-theme-text-muted/20'}`}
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
  const headerRef = useRef<HTMLDivElement>(null)
  const [stickyOffsets, setStickyOffsets] = useState<{
    left: Record<string, number>
    right: Record<string, number>
  }>({ left: {}, right: {} })

  const orderedColumns = useMemo(() => {
    const left = columns.filter((col) => col.sticky === 'left')
    const center = columns.filter((col) => !col.sticky)
    const right = columns.filter((col) => col.sticky === 'right')
    return { left, center, right, all: [...left, ...center, ...right] }
  }, [columns])

  const leftKeys = useMemo(() => {
    const keys: string[] = []
    if (withIncrement) keys.push(INCREMENT_KEY)
    if (withCheckbox) keys.push(CHECKBOX_KEY)
    orderedColumns.left.forEach((col) => keys.push(col.id))
    return keys
  }, [withIncrement, withCheckbox, orderedColumns.left])

  const rightKeys = useMemo(() => {
    const keys: string[] = []
    orderedColumns.right.forEach((col) => keys.push(col.id))
    if (actionColumn) keys.push(ACTION_KEY)
    return keys
  }, [orderedColumns.right, actionColumn])

  const lastCenterColumnId =
    orderedColumns.center.length > 0
      ? orderedColumns.center[orderedColumns.center.length - 1].id
      : undefined
  const lastLeftColumnId =
    orderedColumns.left.length > 0
      ? orderedColumns.left[orderedColumns.left.length - 1].id
      : undefined

  useLayoutEffect(() => {
    const headerEl = headerRef.current
    if (!headerEl) return

    const calculateOffsets = () => {
      const nextLeft: Record<string, number> = {}
      const nextRight: Record<string, number> = {}

      let leftAcc = 0
      leftKeys.forEach((key) => {
        const el = headerEl.querySelector<HTMLElement>(`[data-sticky-key="${key}"]`)
        if (el) {
          nextLeft[key] = leftAcc
          leftAcc += el.getBoundingClientRect().width
        }
      })

      let rightAcc = 0
      for (let i = rightKeys.length - 1; i >= 0; i--) {
        const key = rightKeys[i]
        const el = headerEl.querySelector<HTMLElement>(`[data-sticky-key="${key}"]`)
        if (el) {
          nextRight[key] = rightAcc
          rightAcc += el.getBoundingClientRect().width
        }
      }

      setStickyOffsets({ left: nextLeft, right: nextRight })
    }

    calculateOffsets()

    const observer = new ResizeObserver(calculateOffsets)
    observer.observe(headerEl)

    return () => observer.disconnect()
  }, [leftKeys, rightKeys, data.length])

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
      nextSort = [...sort, { column: sortKey, value: 'DESC' }]
    } else if (currentSort.value === 'DESC') {
      nextSort = sort.map((item) =>
        item.column === sortKey
          ? { ...item, value: 'ASC' }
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

  const getStickyHeaderClass = (side?: 'left' | 'right') => {
    if (side === 'left') return stickyLeftHeaderBase
    if (side === 'right') return stickyRightHeaderBase
    return ''
  }

  const getStickyCellClass = (isLastRow: boolean, side?: 'left' | 'right') => {
    if (side === 'left') {
      const borderB = isLastRow ? 'lg:border-b-0' : 'lg:border-b'
      return `${stickyLeftCellBase} ${borderB}`
    }
    if (side === 'right') {
      const borderB = isLastRow ? 'lg:border-b-0 lg:last:border-b-0' : 'lg:border-b lg:last:border-b'
      return `${stickyRightCellBase} ${borderB}`
    }
    return ''
  }

  const getStickyStyle = (key: string, side?: 'left' | 'right', width?: string): React.CSSProperties | undefined => {
    const style: React.CSSProperties = {}
    if (width) {
      style.width = width
    }
    if (side === 'left' && stickyOffsets.left[key] !== undefined) {
      style.left = `${stickyOffsets.left[key]}px`
    }
    if (side === 'right' && stickyOffsets.right[key] !== undefined) {
      style.right = `${stickyOffsets.right[key]}px`
    }
    return Object.keys(style).length > 0 ? style : undefined
  }

  const shouldRemoveRightBorder = (col: TColumn<T>) => {
    if (rightKeys.length === 0) return false
    if (!col.sticky && col.id === lastCenterColumnId) return true
    if (orderedColumns.center.length === 0 && col.sticky === 'left' && col.id === lastLeftColumnId) return true
    return false
  }

  const renderHeaderData = () =>
    orderedColumns.all.map((col) => {
      const sortKey = getSortKey(col)
      const sortIndex = sort.findIndex((item) => item.column === sortKey)
      const currentSort = sort[sortIndex]
      const headerAlignment = col.alignment?.header
      const verticalClass = getVerticalClass(headerAlignment, DEFAULT_HEADER_ALIGNMENT.vertical)
      const horizontalClass = getHorizontalClass(headerAlignment, DEFAULT_HEADER_ALIGNMENT.horizontal)
      const removeBorderR = shouldRemoveRightBorder(col)
      const stickyClass = getStickyHeaderClass(col.sticky)

      return (
        <div
          key={col.id}
          data-sticky-key={col.sticky ? col.id : undefined}
          className={`${cell} ${verticalClass} ${horizontalClass} ${stickyClass} ${removeBorderR ? 'lg:border-r-0' : ''}`}
          style={getStickyStyle(col.id, col.sticky, getWidth(col))}
        >
          {col.sortable ? (
            <button
              type="button"
              onClick={() => handleSort(col)}
              disabled={disabled}
              className="w-full flex items-center justify-between gap-2 cursor-pointer select-none"
            >
              <span className={`flex-1 ${horizontalClass}`}>
                {col.header}
              </span>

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

  const renderHeader = (withRef = false) => {
    const noRemoveBorderR =
      rightKeys.length > 0 &&
      !withCheckbox &&
      orderedColumns.left.length === 0 &&
      orderedColumns.center.length === 0

    const checkboxRemoveBorderR =
      rightKeys.length > 0 &&
      orderedColumns.left.length === 0 &&
      orderedColumns.center.length === 0

    return (
      <div ref={withRef ? headerRef : undefined} className="table-row">
        {withIncrement && (
          <div
            data-sticky-key={INCREMENT_KEY}
            className={`${cell} lg:align-top lg:w-px ${getStickyHeaderClass('left')} ${noRemoveBorderR ? 'lg:border-r-0' : ''}`}
            style={getStickyStyle(INCREMENT_KEY, 'left')}
          >
            <div className="w-full h-full flex items-center justify-center">
              No
            </div>
          </div>
        )}

        {withCheckbox && (
          <div
            data-sticky-key={CHECKBOX_KEY}
            className={`${cellRow} lg:align-top lg:w-px ${getStickyHeaderClass('left')} ${checkboxRemoveBorderR ? 'lg:border-r-0' : ''}`}
            style={getStickyStyle(CHECKBOX_KEY, 'left')}
          >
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
          <div
            data-sticky-key={ACTION_KEY}
            className={`${cellRowEnd} lg:align-top lg:w-px ${getStickyHeaderClass('right')}`}
            style={getStickyStyle(ACTION_KEY, 'right')}
          >
            <div className="w-full flex items-center justify-center">
              {actionHeader}
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderRows = () =>
    data.map((row, index) => {
      const isLastRow = index === data.length - 1
      const lastRowBorderClass = isLastRow ? 'lg:border-b-0' : ''

      const noRemoveBorderR =
        rightKeys.length > 0 &&
        !withCheckbox &&
        orderedColumns.left.length === 0 &&
        orderedColumns.center.length === 0

      const checkboxRemoveBorderR =
        rightKeys.length > 0 &&
        orderedColumns.left.length === 0 &&
        orderedColumns.center.length === 0

      return (
        <div
          key={`table-${index}`}
          className="group flex flex-col overflow-hidden rounded-lg border border-theme-border bg-theme-surface text-theme-text hover:bg-theme-hover transition-colors duration-300 lg:table-row lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:hover:bg-theme-hover"
        >
          {withIncrement && (
            <Cell
              label="No"
              width="1px"
              className={`${getStickyCellClass(isLastRow, 'left')} ${noRemoveBorderR ? 'lg:border-r-0' : ''}`}
              style={getStickyStyle(INCREMENT_KEY, 'left')}
            >
              <div className="flex justify-center">
                {getNumber(index)}
              </div>
            </Cell>
          )}

          {withCheckbox && (
            <Cell
              label="Select"
              width="1px"
              className={`${getStickyCellClass(isLastRow, 'left')} ${checkboxRemoveBorderR ? 'lg:border-r-0' : ''}`}
              style={getStickyStyle(CHECKBOX_KEY, 'left')}
            >
              <div className="flex justify-center">
                <FormCheckbox
                  disabled={disabled}
                  checked={isChecked(row)}
                  onChange={() => toggleRow(row)}
                />
              </div>
            </Cell>
          )}

          {orderedColumns.all.map((col) => {
            const value = getValue(row, col.value)
            const sortKey = getSortKey(col)
            const sortIndex = sort.findIndex((item) => item.column === sortKey)
            const currentSort = sort[sortIndex]
            const contentAlignment = col.alignment?.content
            const horizontalClass = getHorizontalClass(contentAlignment, DEFAULT_CONTENT_ALIGNMENT.horizontal)
            const justifyClass = getJustifyClass(contentAlignment, DEFAULT_CONTENT_ALIGNMENT.horizontal)
            const removeBorderR = shouldRemoveRightBorder(col)
            const stickyClass = col.sticky
              ? getStickyCellClass(isLastRow, col.sticky)
              : lastRowBorderClass

            return (
              <Cell
                key={col.id}
                label={col.header}
                width={getWidth(col)}
                alignment={contentAlignment}
                sortable={col.sortable}
                sortValue={currentSort?.value}
                sortOrder={currentSort ? sortIndex + 1 : undefined}
                onSort={() => handleSort(col)}
                className={`${stickyClass} ${removeBorderR ? 'lg:border-r-0' : ''}`}
                style={getStickyStyle(col.id, col.sticky)}
              >
                <div
                  className={`w-full min-w-0 text-left break-all sm:wrap-break-word lg:w-auto lg:break-normal flex ${justifyClass} ${horizontalClass}`}
                >
                  {col.customRender
                    ? col.customRender(row)
                    : value}
                </div>
              </Cell>
            )
          })}

          {actionColumn && (
            <Cell
              width="1px"
              className={getStickyCellClass(isLastRow, 'right')}
              style={getStickyStyle(ACTION_KEY, 'right')}
            >
              <div className="w-fit flex flex-row flex-wrap lg:flex-nowrap justify-end gap-1">
                {actionColumn(row, index)}
              </div>
            </Cell>
          )}
        </div>
      )
    })

  const renderPagination = () => {
    if (pagination) {
      const { from, to } = getRange()

      return (
        <div className="flex flex-col lg:flex-row items-start justify-between py-3 text-xs sm:text-sm text-theme-text-secondary transition-colors duration-300 gap-3">
          <div className="w-fit flex flex-col">
            <span className="w-full lg:w-fit flex flex-row justify-center lg:justify-start gap-1">
              {t('info', { type: 'components', target: 'table', params: { from, to, total: pagination.totalData } })} {pagination.totalData !== pagination.totalWithoutFilter ? <b>({t('filterd', { type: 'components', target: 'table' })})</b> : ''}
            </span>
            {pagination.totalData !== pagination.totalWithoutFilter && (
              <span>
                {t('totalWithoutFilter', { type: 'components', target: 'table', params: { totalWithoutFilter: pagination.totalWithoutFilter } })}
              </span>
            )}
          </div>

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
    alignment,
    sortable,
    sortValue,
    sortOrder,
    onSort,
    className = '',
    style,
    children,
  }: TCell) => (
    <div
      className={`${!label || label === 'Select' || label === 'No' ? cellRow : cell} ${getVerticalClass(alignment, DEFAULT_CONTENT_ALIGNMENT.vertical)} ${label ? 'justify-between' : 'justify-end'} ${width ? 'lg:w-(--col-w)' : ''} ${className}`}
      style={
        width
          ? ({ ...style, '--col-w': width } as React.CSSProperties)
          : style
      }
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
            {renderHeader(true)}
          </div>

          <div className="contents lg:table-row-group">
            {renderRows()}
          </div>

          {withFooter && (
            <div className="hidden lg:table-header-group bg-theme-main-invert dark:bg-theme-secondary text-theme-text-invert dark:text-theme-text font-semibold transition-colors duration-300">
              {renderHeader(false)}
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
import { useMemo, useEffect, useState } from 'react'
import moment from 'moment'
import { useForm, FormProvider } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { CiCalendar, CiTimer } from "react-icons/ci"

import { formatNumber, calculatePercent, formatOrderBy, parseOrderBy } from '~/lib/transformer'

import Access from '~/components/access'
import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Button from '~/components/button'
import Accordion from '~/components/accordion'
import Table, { type TColumn } from '~/components/table'
import Badge from '~/components/badge'
import ImageRender from '~/components/imageRender'
import ActionButton from '~/components/table/actionButton'

import FormInput from '~/components/formInput'
import FormSelect from '~/components/formSelect'
import FormSelectMenuCategory from '~/components/formSelectMenuCategory'

import { useMenuConfigurationStore } from '~/stores/menuConfiguration'
import type { TMenu } from '~/features/menu/types'
import {
  useMenuConfigurationFilterFormatted,
  useGetListMenuConfiguration,
} from '~/features/menuConfiguration/hook'

import { type TFilterSchema } from '~/validators/global'

const ListMenuPage = () => {
  const navigate = useNavigate()

  const menuData = useMenuConfigurationStore((s) => s.menuConfiguration)
  const filterFormatted = useMenuConfigurationFilterFormatted()
  const setMenuFilter = useMenuConfigurationStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)

  const { isFetching } = useGetListMenuConfiguration(filterFormatted)

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      menuCategoryId: undefined,
      isActive: undefined
    }
  })

  const loadingState = useMemo(() => isFetching, [isFetching])

  const defaultSort = useMemo(
    () => menuData.filter?.orderBy ? parseOrderBy(menuData.filter?.orderBy) : [],
    [menuData.filter]
  )

  const onReset = () => {
    form.reset({
      search: '',
      menuCategoryId: undefined,
      isActive: undefined
    })
    setMenuFilter({
      ...menuData.filter,
      page: 1,
      limit: 10,
      search: '',
      menuCategoryId: undefined,
      isActive: undefined,
      orderBy: undefined
    })
  }

  const onSubmit = (data: TFilterSchema) => {
    setMenuFilter({
      ...menuData.filter,
      page: 1,
      search: data.search,
      menuCategoryId: data.menuCategoryId,
      isActive: data.isActive
    })
  }

  const columns = useMemo(() => {
    const cols: TColumn<TMenu>[] = []

    cols.push(
      {
        id: 'name',
        header: 'Menu',
        sortable: true,
        value: 'name',
        width: {
          value: 25,
          type: '%',
        },
        customRender: (val) => {
          return (
            <div className="flex w-full items-center gap-3 py-0.5">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-md border border-theme-border bg-theme-hover/40">
                <ImageRender fileId={val?.fileId} />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-sm font-semibold text-theme-text">
                  {val.name}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge>{val.slug}</Badge>
                </div>
              </div>
            </div>
          )
        },
      },
      {
        id: 'category',
        header: 'Category',
        sortable: true,
        value: 'categoryName',
        customRender: (item) => {
          const categoryName = item?.menuCategory?.name

          if (!categoryName) {
            return <span className="text-xs text-theme-text-muted">-</span>
          }

          return (
            <span className="inline-flex whitespace-nowrap rounded-md bg-theme-hover px-2 py-1 text-xs font-medium text-theme-text-secondary">
              {categoryName}
            </span>
          )
        },
      },
      {
        id: 'price',
        header: 'Price',
        // sortable: true,
        value: 'realPrice',
        alignment: { content: { horizontal: 'right' } },
        customRender: (item) => {
          const hasDiscount = item.basePrice !== item.realPrice

          return (
            <div className="flex flex-col items-end gap-0.5 tabular-nums">
              <span className="whitespace-nowrap text-xs font-bold text-theme-accent">
                Rp{formatNumber(item.realPrice)}
              </span>
              {hasDiscount && (
                <span className="whitespace-nowrap text-[11px] text-theme-text-muted line-through">
                  Rp{formatNumber(item.basePrice)}
                </span>
              )}
              {hasDiscount && (
                <Badge variant="danger">
                  -{calculatePercent(item?.basePrice, item.realPrice)}%
                </Badge>
              )}
            </div>
          )
        },
      },
      {
        id: 'isActive',
        header: 'Status',
        value: 'isActive',
        alignment: { content: { horizontal: 'middle' } },
        customRender: (val) =>
          val.isActive ? (
            <Badge variant="success">Active</Badge>
          ) : (
            <Badge variant="danger">Inactive</Badge>
          ),
      },
      {
        id: 'menuConfigurations',
        header: 'Configurations',
        value: 'menuConfigurations',
        alignment: { content: { horizontal: 'middle' } },
        customRender: (val) => {
          const configs = val.menuConfigurations ?? []

          if (configs.length > 0) {
            return <Badge variant="success">Configured ({configs.length})</Badge>
          }

          return <Badge variant="danger">Not Configured</Badge>
        },
      },
      {
        id: 'createdAt',
        header: 'Created Date',
        sortable: true,
        value: 'createdAt',
        customRender: (val) => {
          if (!val.createdAt) {
            return <span className="text-xs text-theme-text-muted">-</span>
          }

          return (
            <div className="flex flex-col gap-0.5 py-0.5">
              <span className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-theme-text">
                <CiCalendar className="shrink-0 text-sm text-theme-text-secondary" />
                {moment(val.createdAt).format('DD MMM YYYY')}
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] tabular-nums text-theme-text-muted">
                <CiTimer className="shrink-0 text-xs" />
                {moment(val.createdAt).format('HH:mm:ss')}
              </span>
            </div>
          )
        },
      },
      {
        id: 'updatedAt',
        header: 'Updated Date',
        sortable: true,
        value: 'updatedAt',
        customRender: (val) => {
          if (!val.updatedAt) {
            return <span className="text-xs text-theme-text-muted">-</span>
          }

          return (
            <div className="flex flex-col gap-0.5 py-0.5">
              <span className="flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-theme-text">
                <CiCalendar className="shrink-0 text-sm text-theme-text-secondary" />
                {moment(val.updatedAt).format('DD MMM YYYY')}
              </span>
              <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] tabular-nums text-theme-text-muted">
                <CiTimer className="shrink-0 text-xs" />
                {moment(val.updatedAt).format('HH:mm:ss')}
              </span>
            </div>
          )
        },
      }
    )

    return cols
  }, [menuData.data])

  useEffect(() => {
    form.setValue('search', menuData?.filter?.search)
    form.setValue('menuCategoryId', menuData?.filter?.menuCategoryId)
    form.setValue('isActive', menuData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Menu Configuration'}
        subtitle={'Menu configuration management'}
        data={
          [
            { title: 'Menu configuration' }
          ]
        }
      />

      <Accordion title="Filter Menu Configuration" open={openFilter} onOpenChange={setOpenFilter}>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full flex flex-col gap-3">
            <div className="w-full">
              <FormInput
                name="search"
                label="Search"
                placeholder="Search..."
                disabled={loadingState}
              />
            </div>

            <FormSelect
              name="isActive"
              label="Status"
              disabled={loadingState}
              clearable
              options={[
                { value: true, label: 'Active' },
                { value: false, label: 'Inactive' },
              ]}
            />

            <FormSelectMenuCategory
              name="menuCategoryId"
              label="Menu Category"
              disabled={loadingState}
              control={form.control}
              clearable
            />

            <div className="w-full flex flex-row gap-3 justify-end">
              <Button type="reset" label="Reset" variant="reset" onClick={onReset} isLoading={loadingState} disabled={loadingState} />
              <Button type="submit" label="Filter" variant="primary" isLoading={loadingState} disabled={loadingState} />
            </div>

          </form>
        </FormProvider>
      </Accordion>

      <Card>
        <div className="w-full flex flex-col gap-5">
          <Table<TMenu>
            withIncrement
            isLoading={loadingState}
            columns={columns}
            data={menuData.data ?? []}
            actionColumn={(item) => {
              return (
                <div className='flex flex-row items-center gap-2'>
                  <Access permissions={["menuconfiguration.view", "menuconfiguration.update"]}>
                    <ActionButton onClick={() => navigate(`/master/menu-management/menu-configuration/update/${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>
                </div>
              )
            }}
            pagination={menuData?.pagination}
            defaultSort={defaultSort}
            onSortChange={(sort) => {
              setMenuFilter({
                ...menuData.filter,
                orderBy: sort?.length > 0 ? formatOrderBy(sort) : undefined
              })
            }}
            onLimitChange={(limit) => {
              setMenuFilter({
                ...menuData.filter,
                page: 1,
                limit
              })
            }}
            onPageChange={(page) => {
              setMenuFilter({
                ...menuData.filter,
                page
              })
            }}
          />
        </div>
      </Card>
    </div>
  )
}

export default ListMenuPage
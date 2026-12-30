import { useMemo, useEffect, useState } from 'react'
import moment from 'moment'
import { useForm, FormProvider } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { formatNumber, calculatePercent, formatOrderBy, parseOrderBy } from '~/lib/transformer'

import Access from '~/components/access'
import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Tooltip from '~/components/tooltip'
import Button from '~/components/button'
import Accordion from '~/components/accordion'
import Table, { type TColumn } from '~/components/table'
import Badge from '~/components/badge'
import ImageRender from '~/components/imageRender'
import ActionButton from '~/components/table/actionButton'

import FormInput from '~/components/formInput'
import FormSelect from '~/components/formSelect'
import FormSelectMenuCategory from '~/components/formSelectMenuCategory'

import { useMenuStore } from '~/stores/menu'
import type { TMenu } from '~/features/menu/types'
import {
  useMenuFilterFormatted,
  useGetListMenu,
  // useDeleteMenu
} from '~/features/menu/hook'

import { type TFilterSchema } from '~/validators/global'

const ListMenuPage = () => {
  const navigate = useNavigate()

  const menuData = useMenuStore((s) => s.menu)
  const filterFormatted = useMenuFilterFormatted()
  const setMenuFilter = useMenuStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)

  const { isFetching } = useGetListMenu(filterFormatted)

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
        header: 'Name',
        sortable: true,
        value: 'name',
        width: {
          value: 20,
          type: '%'
        },
        customRender: (val) => {
          return (
            <div className="w-full flex flex-row gap-3">
              <div className="w-20 h-13"><ImageRender fileId={val?.fileId} /></div>
              <div className="w-full flex flex-col gap-1">
                <span className="font-bold">{val.name}</span>
                <div className="w-fit flex flex-wrap gap-3">
                  <Badge>{val.slug}</Badge>
                  {val?.basePrice !== val?.realPrice && <Badge variant="danger">Disc: {calculatePercent(val?.basePrice, val.realPrice)}%</Badge>}
                </div>
              </div>
            </div>
          )
        }
      },
      {
        id: 'category',
        header: 'Category',
        sortable: true,
        value: 'categoryName',
        customRender: (item) => {
          return item?.menuCategory?.name ?? '-'
        }
      },
      {
        id: 'basePrice',
        header: 'Base Price',
        sortable: true,
        value: 'basePrice',
        customRender: (item) => {
          return `Rp${formatNumber(item.basePrice)}`
        }
      },
      {
        id: 'realPrice',
        header: 'Real Price',
        sortable: true,
        value: 'realPrice',
        customRender: (item) => {
          return `Rp${formatNumber(item.realPrice)}`
        }
      },
      {
        id: 'isActive',
        header: 'Status',
        value: 'isActive',
        customRender: (val) => {
          if (val.isActive) {
            return <Badge variant="success">Active</Badge>
          } else {
            return <Badge variant="danger">Inactive</Badge>
          }
        }
      },
      {
        id: 'createdAt',
        header: 'Created Date',
        sortable: true,
        value: 'createdAt',
        customRender: (val) => moment(val.createdAt).format('YYYY-MM-DD HH:mm:ss')
      },
      {
        id: 'updatedAt',
        header: 'Updated Date',
        sortable: true,
        value: 'updatedAt',
        customRender: (val) => moment(val.updatedAt).format('YYYY-MM-DD HH:mm:ss')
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
        title={'Menu'}
        subtitle={'Menu management'}
        data={
          [
            { title: 'Menu' }
          ]
        }
      />

      <Access permissions={"menu.create"}>
        <div className="w-full flex flex-row justify-end">
          <Tooltip label="Add New Menu ">
            <Button
              label={(
                <div className="flex flex-row gap-1">
                  {!loadingState && <span>+</span>}
                </div>
              )}
              isLoading={loadingState} disabled={loadingState}
              onClick={() => navigate('/master/menu-management/menu/create')}
            />
          </Tooltip>
        </div>
      </Access>

      <Accordion title="Filter Menu " open={openFilter} onOpenChange={setOpenFilter}>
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
                  <Access permissions={["menu.view", "menu.update"]}>
                    <ActionButton onClick={() => navigate(`/master/menu-management/menu/update/${item.id}`)} type="edit" tooltip="Ubah" />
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
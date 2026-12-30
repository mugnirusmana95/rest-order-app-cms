import { useMemo, useEffect, useState } from 'react'
import moment from 'moment'
import { useForm, FormProvider } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { formatOrderBy, parseOrderBy } from '~/lib/transformer'

import type { TMenuCategory } from '~/features/menuCategory/types'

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
import Confirmation from '~/components/confirmation'

import FormInput from '~/components/formInput'
import FormSelect from '~/components/formSelect'

import { useMenuCategoryStore } from '~/stores/menuCategory'
import {
  useGetListMenuCategory,
  useDeleteMenuCategory
} from '~/features/menuCategory/hook'

import { type TFilterSchema } from '~/validators/global'

const ListMenuCategoryPage = () => {
  const navigate = useNavigate()

  const menuCategoryData = useMenuCategoryStore((s) => s.menuCategory)
  const setMenuCategoryFilter = useMenuCategoryStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState<boolean>(false)
  const [selectedData, setSelectedData] = useState<TMenuCategory | null>(null)

  const { isFetching } = useGetListMenuCategory(menuCategoryData?.filter)
  const { mutate: deleteMenuCategory, isPending: isDeleting } = useDeleteMenuCategory()

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      isActive: undefined
    }
  })

  const onReset = () => {
    form.reset({
      search: '',
      isActive: undefined
    })
    setMenuCategoryFilter({
      ...menuCategoryData.filter,
      page: 1,
      limit: 10,
      search: '',
      isActive: undefined,
      orderBy: undefined
    })
  }

  const onSubmit = (data: TFilterSchema) => {
    setMenuCategoryFilter({
      ...menuCategoryData.filter,
      page: 1,
      search: data.search,
      isActive: data.isActive
    })
  }

  const onDelete = (id: string) => {
    deleteMenuCategory(id, {
      onSettled: () => onCloseConfirmDelete()
    })
  }

  const onCloseConfirmDelete = () => {
    setSelectedData(null)
    setShowConfirmDelete(false)
  }

  const loadingState = useMemo(() => isFetching || isDeleting, [isFetching, isDeleting])

  const defaultSort = useMemo(
    () => menuCategoryData.filter?.orderBy ? parseOrderBy(menuCategoryData.filter?.orderBy) : [],
    [menuCategoryData.filter]
  )

  const columns = useMemo(() => {
    const cols: TColumn<TMenuCategory>[] = []

    cols.push(
      {
        id: 'name',
        header: 'Name',
        sortable: true,
        value: 'name',
        width: {
          value: 50,
          type: '%'
        },
        customRender: (val) => {
          return (
            <div className="w-full flex flex-row gap-3">
              <div className="w-20 h-13"><ImageRender fileId={val.fileId} /></div>
              <div className="w-full flex flex-col gap-1">
                <span className="font-bold">{val.name}</span>
                <div className="w-fit"><Badge>{val.slug}</Badge></div>
              </div>
            </div>
          )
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
  }, [menuCategoryData.data])

  useEffect(() => {
    form.setValue('search', menuCategoryData?.filter?.search)
    form.setValue('isActive', menuCategoryData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Menu Category'}
        subtitle={'Menu category management'}
        data={
          [
            { title: 'Menu Category' }
          ]
        }
      />

      <Access permissions={"menucategory.create"}>
        <div className="w-full flex flex-row justify-end">
          <Tooltip label="Add New Menu Category">
            <Button
              label={(
                <div className="flex flex-row gap-1">
                  {!loadingState && <span>+</span>}
                </div>
              )}
              isLoading={loadingState} disabled={loadingState}
              onClick={() => navigate('/master/menu-management/menu-category/create')}
            />
          </Tooltip>
        </div>
      </Access>

      <Accordion title="Filter Menu Category" open={openFilter} onOpenChange={setOpenFilter}>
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

            <div className="w-full flex flex-row gap-3 justify-end">
              <Button type="reset" label="Reset" variant="reset" onClick={onReset} isLoading={loadingState} disabled={loadingState} />
              <Button type="submit" label="Filter" variant="primary" isLoading={loadingState} disabled={loadingState} />
            </div>

          </form>
        </FormProvider>
      </Accordion>

      <Card>
        <div className="w-full flex flex-col gap-5">
          <Table<TMenuCategory>
            withIncrement
            isLoading={loadingState}
            columns={columns}
            data={menuCategoryData.data ?? []}
            actionColumn={(item) => {
              return (
                <div className='flex flex-row items-center gap-2'>
                  <Access permissions={["menucategory.view", "menucategory.update"]}>
                    <ActionButton onClick={() => navigate(`/master/menu-management/menu-category/update/${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>
                  <Access permissions={"menucategory.delete"}>
                    <ActionButton
                      onClick={() => {
                        setSelectedData(item)
                        setShowConfirmDelete(true)
                      }}
                      type="delete"
                      tooltip="Hapus"
                    />
                  </Access>
                </div>
              )
            }}
            pagination={menuCategoryData?.pagination}
            defaultSort={defaultSort}
            onSortChange={(sort) => {
              setMenuCategoryFilter({
                ...menuCategoryData.filter,
                orderBy: sort?.length > 0 ? formatOrderBy(sort) : undefined
              })
            }}
            onLimitChange={(limit) => {
              setMenuCategoryFilter({
                ...menuCategoryData.filter,
                page: 1,
                limit
              })
            }}
            onPageChange={(page) => {
              setMenuCategoryFilter({
                ...menuCategoryData.filter,
                page
              })
            }}
          />
        </div>
      </Card>

      <Confirmation
        open={showConfirmDelete}
        isLoading={loadingState}
        title="Delete Menu Category"
        message={(
          <>Delete Menu Category <span className="font-extrabold italic">{selectedData?.name}</span></>
        )}
        onClose={() => onCloseConfirmDelete()}
        onConfirm={() => onDelete(selectedData?.id!)}
      />
    </div>
  )
}

export default ListMenuCategoryPage

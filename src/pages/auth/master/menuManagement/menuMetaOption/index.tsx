import { useMemo, useEffect, useState } from 'react'
import moment from 'moment'
import { useForm, FormProvider } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { formatNumber, formatOrderBy, parseOrderBy } from '~/lib/transformer'

import Access from '~/components/access'
import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Button from '~/components/button'
import Accordion from '~/components/accordion'
import Table, { type TColumn } from '~/components/table'
import Badge from '~/components/badge'
import ActionButton from '~/components/table/actionButton'
import Confirmation from '~/components/confirmation'

import FormInput from '~/components/formInput'
import FormSelect from '~/components/formSelect'

import { useMenuMetaOptionStore } from '~/stores/menuMetaOption'
import type { TMenuMetaOption } from '~/features/menuMetaOption/types'
import {
  useGetListMenuMetaOption,
  useDeleteMenuMetaOption
} from '~/features/menuMetaOption/hook'

import { type TFilterSchema } from '~/validators/global'

const ListMenuMetaOptionPage = () => {
  const navigate = useNavigate()

  const menuMetaOptionData = useMenuMetaOptionStore((s) => s.menuMetaOption)
  const setMenuMetaOptionFilter = useMenuMetaOptionStore((s) => s.setFilter)

  const [showConfirmDelete, setShowConfirmDelete] = useState<boolean>(false)
  const [selectedData, setSelectedData] = useState<TMenuMetaOption | null>(null)
  const [openFilter, setOpenFilter] = useState<boolean>(false)

  const { isFetching } = useGetListMenuMetaOption(menuMetaOptionData?.filter)
  const { mutate: deleteMenuMetaOption, isPending: isDeleting } = useDeleteMenuMetaOption()

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      isActive: undefined
    }
  })

  const loadingState = useMemo(() => isFetching || isDeleting, [isFetching, isDeleting])

  const defaultSort = useMemo(
    () => menuMetaOptionData.filter?.orderBy ? parseOrderBy(menuMetaOptionData.filter?.orderBy) : [],
    [menuMetaOptionData.filter]
  )

  const onReset = () => {
    form.reset({
      search: '',
      isActive: undefined
    })
    setMenuMetaOptionFilter({
      ...menuMetaOptionData.filter,
      page: 1,
      limit: 10,
      search: '',
      isActive: undefined,
      orderBy: undefined
    })
  }

  const onSubmit = (data: TFilterSchema) => {
    setMenuMetaOptionFilter({
      ...menuMetaOptionData.filter,
      page: 1,
      search: data.search,
      isActive: data.isActive
    })
  }

  const onDelete = (id: string) => {
    deleteMenuMetaOption(id, {
      onSettled: () => onCloseConfirmDelete()
    })
  }

  const onCloseConfirmDelete = () => {
    setSelectedData(null)
    setShowConfirmDelete(false)
  }

  const columns = useMemo(() => {
    const cols: TColumn<TMenuMetaOption>[] = []

    cols.push(
      {
        id: 'name',
        header: 'Name',
        sortable: true,
        value: 'name',
        width: {
          value: 25,
          type: '%'
        }
      },
      {
        id: 'menuMetaName',
        header: 'Menu Meta',
        sortable: true,
        sortColumn: 'menuMetaId',
        value: 'menuMeta?.name',
      },
      {
        id: 'sequence',
        header: 'Sequence',
        sortable: true,
        value: 'sequence',
        alignment: { content: { horizontal: 'right' } },
        width: {
          value: 1,
          type: '%'
        },
      },
      {
        id: 'additionalPrice',
        header: 'Additional Price',
        sortable: true,
        value: 'additionalPrice',
        alignment: { content: { horizontal: 'right' } },
        customRender: (val) => `Rp${formatNumber(val.additionalPrice)}`
      },
      {
        id: 'isActive',
        header: 'Status',
        value: 'isActive',
        alignment: { content: { horizontal: 'middle' } },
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
  }, [menuMetaOptionData.data])

  useEffect(() => {
    form.setValue('search', menuMetaOptionData?.filter?.search)
    form.setValue('isActive', menuMetaOptionData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Menu Meta Option'}
        subtitle={'Menu meta option management'}
        data={
          [
            { title: 'Menu Meta Option' }
          ]
        }
      />

      <Accordion title="Filter Menu Meta Option" open={openFilter} onOpenChange={setOpenFilter}>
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
          <Table<TMenuMetaOption>
            withIncrement
            isLoading={loadingState}
            columns={columns}
            data={menuMetaOptionData.data ?? []}
            actionColumn={(item) => {
              return (
                <div className='flex flex-row items-center gap-2'>
                  <Access permissions={["menumetaoption.view", "menumetaoption.update"]}>
                    <ActionButton onClick={() => navigate(`/master/menu-management/menu-meta-option/update/${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>
                  <Access permissions={"menumetaoption.delete"}>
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
            pagination={menuMetaOptionData?.pagination}
            defaultSort={defaultSort}
            onSortChange={(sort) => {
              setMenuMetaOptionFilter({
                ...menuMetaOptionData.filter,
                orderBy: sort?.length > 0 ? formatOrderBy(sort) : undefined
              })
            }}
            onLimitChange={(limit) => {
              setMenuMetaOptionFilter({
                ...menuMetaOptionData.filter,
                page: 1,
                limit
              })
            }}
            onPageChange={(page) => {
              setMenuMetaOptionFilter({
                ...menuMetaOptionData.filter,
                page
              })
            }}
          />
        </div>
      </Card>

      <Confirmation
        open={showConfirmDelete}
        title="Delete Menu Meta Option"
        message={`Apakah anda yakin ingin menghapus ${selectedData?.name}?`}
        onClose={() => onCloseConfirmDelete()}
        onConfirm={() => onDelete(selectedData?.id!)}
      />
    </div>
  )
}

export default ListMenuMetaOptionPage
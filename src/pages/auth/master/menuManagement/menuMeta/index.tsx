import { useMemo, useEffect, useState } from 'react'
import moment from 'moment'
import { useForm, FormProvider } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { formatNumber, formatOrderBy, parseOrderBy } from '~/lib/transformer'

import Access from '~/components/access'
import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Tooltip from '~/components/tooltip'
import Button from '~/components/button'
import Accordion from '~/components/accordion'
import Table, { type TColumn } from '~/components/table'
import Badge from '~/components/badge'
import ActionButton from '~/components/table/actionButton'

import FormInput from '~/components/formInput'
import FormSelect from '~/components/formSelect'

import { useMenuMetaStore } from '~/stores/menuMeta'
import type { TMenuMeta } from '~/features/menuMeta/types'
import {
  useGetListMenuMeta,
  // useDeleteMenuMeta
} from '~/features/menuMeta/hook'

import { type TFilterSchema } from '~/validators/global'

const ListMenuMetaPage = () => {
  const navigate = useNavigate()

  const menuMetaData = useMenuMetaStore((s) => s.menuMeta)
  const setMenuMetaFilter = useMenuMetaStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)

  const { isFetching } = useGetListMenuMeta(menuMetaData?.filter)

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      isActive: undefined
    }
  })

  const loadingState = useMemo(() => isFetching, [isFetching])

  const defaultSort = useMemo(
    () => menuMetaData.filter?.orderBy ? parseOrderBy(menuMetaData.filter?.orderBy) : [],
    [menuMetaData.filter]
  )

  const onReset = () => {
    form.reset({
      search: '',
      isActive: undefined
    })
    setMenuMetaFilter({
      ...menuMetaData.filter,
      page: 1,
      limit: 10,
      search: '',
      isActive: undefined,
      orderBy: undefined
    })
  }

  const onSubmit = (data: TFilterSchema) => {
    setMenuMetaFilter({
      ...menuMetaData.filter,
      page: 1,
      search: data.search,
      isActive: data.isActive
    })
  }

  const columns = useMemo(() => {
    const cols: TColumn<TMenuMeta>[] = []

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
        id: 'menuMetaOptions',
        header: 'Options',
        sortable: false,
        value: 'menuMetaOptions',
        width: {
          value: 25,
          type: '%'
        },
        customRender: (item) => {
          return (
            <div className="w-full flex flex-wrap gap-3">
              {item.menuMetaOptions?.map((item, index) => {
                const additionalPrice = () => {
                  if (item.additionalPrice > 0) {
                    return <span>- Rp{formatNumber(item.additionalPrice)}</span>
                  }
                  return <></>
                }
                return (
                  <Badge key={`badge-option-${item.id}-${index}`} variant={!item?.isActive ? 'danger' : 'default'} ><div className="whitespace-nowrap">{item.sequence}. {item.name} {additionalPrice()}</div></Badge>
                )
              })}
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
  }, [menuMetaData.data])

  useEffect(() => {
    form.setValue('search', menuMetaData?.filter?.search)
    form.setValue('isActive', menuMetaData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Menu Meta'}
        subtitle={'Menu meta management'}
        data={
          [
            { title: 'Menu Meta' }
          ]
        }
      />

      <Access permissions={"menumeta.create"}>
        <div className="w-full flex flex-row justify-end">
          <Tooltip label="Add New Menu Meta">
            <Button
              label={(
                <div className="flex flex-row gap-1">
                  {!loadingState && <span>+</span>}
                </div>
              )}
              isLoading={loadingState} disabled={loadingState}
              onClick={() => navigate('/master/menu-management/menu-meta/create')}
            />
          </Tooltip>
        </div>
      </Access>

      <Accordion title="Filter Menu Meta" open={openFilter} onOpenChange={setOpenFilter}>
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
          <Table<TMenuMeta>
            withIncrement
            isLoading={loadingState}
            columns={columns}
            data={menuMetaData.data ?? []}
            actionColumn={(item) => {
              return (
                <div className='flex flex-row items-center gap-2'>
                  <Access permissions={["menumeta.view", "menumeta.update"]}>
                    <ActionButton onClick={() => navigate(`/master/menu-management/menu-meta/update/${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>
                </div>
              )
            }}
            pagination={menuMetaData?.pagination}
            defaultSort={defaultSort}
            onSortChange={(sort) => {
              setMenuMetaFilter({
                ...menuMetaData.filter,
                orderBy: sort?.length > 0 ? formatOrderBy(sort) : undefined
              })
            }}
            onLimitChange={(limit) => {
              setMenuMetaFilter({
                ...menuMetaData.filter,
                page: 1,
                limit
              })
            }}
            onPageChange={(page) => {
              setMenuMetaFilter({
                ...menuMetaData.filter,
                page
              })
            }}
          />
        </div>
      </Card>
    </div>
  )
}

export default ListMenuMetaPage
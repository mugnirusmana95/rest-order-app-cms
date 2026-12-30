import { useMemo, useEffect, useState } from 'react'
import moment from 'moment'
import { useForm, FormProvider } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { formatOrderBy, parseOrderBy } from '~/lib/transformer'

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

import { usePermissionStore } from '~/stores/permission'
import type { TPermission } from '~/features/permission/types'
import {
  useGetListPermission,
  // useDeletePermission
} from '~/features/permission/hook'

import { type TFilterSchema } from '~/validators/global'

const ListPermissionPage = () => {
  const navigate = useNavigate()

  const permissionData = usePermissionStore((s) => s.permission)
  const setPermissionFilter = usePermissionStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)

  const { isFetching } = useGetListPermission(permissionData.filter)

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      isActive: undefined
    }
  })

  const loadingState = useMemo(() => isFetching, [isFetching])

  const defaultSort = useMemo(
    () => permissionData.filter?.orderBy ? parseOrderBy(permissionData.filter?.orderBy) : [],
    [permissionData.filter]
  )

  const onReset = () => {
    form.reset({
      search: '',
      isActive: undefined
    })
    setPermissionFilter({
      ...permissionData.filter,
      page: 1,
      limit: 10,
      search: '',
      isActive: undefined,
      orderBy: undefined
    })
  }

  const onSubmit = (data: TFilterSchema) => {
    setPermissionFilter({
      ...permissionData.filter,
      page: 1,
      search: data.search,
      isActive: data.isActive
    })
  }

  const columns = useMemo(() => {
    const cols: TColumn<TPermission>[] = []

    cols.push(
      {
        id: 'name',
        header: 'Name',
        sortable: true,
        value: 'name',
        width: {
          value: 20,
          type: '%'
        }
      },
      {
        id: 'code',
        header: 'Code',
        sortable: true,
        value: 'code',
        width: {
          value: 20,
          type: '%'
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
  }, [permissionData.data])

  useEffect(() => {
    form.setValue('search', permissionData?.filter?.search)
    form.setValue('isActive', permissionData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Permission'}
        subtitle={'Permission management'}
        data={
          [
            { title: 'Permission' }
          ]
        }
      />

      <Access permissions={"permission.create"}>
        <div className="w-full flex flex-row justify-end">
          <Tooltip label="Add New Permission ">
            <Button
              label={(
                <div className="flex flex-row gap-1">
                  {!loadingState && <span>+</span>}
                </div>
              )}
              isLoading={loadingState} disabled={loadingState}
              onClick={() => navigate('/master/permission-management/permission/create')}
            />
          </Tooltip>
        </div>
      </Access>

      <Accordion title="Filter Permission " open={openFilter} onOpenChange={setOpenFilter}>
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
          <Table<TPermission>
            withIncrement
            isLoading={loadingState}
            columns={columns}
            data={permissionData.data ?? []}
            actionColumn={(item) => {
              return (
                <div className='flex flex-row items-center gap-2'>
                  <Access permissions={["permission.view", "permission.update"]}>
                    <ActionButton onClick={() => navigate(`/master/permission-management/permission/update/${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>
                </div>
              )
            }}
            pagination={permissionData?.pagination}
            defaultSort={defaultSort}
            onSortChange={(sort) => {
              setPermissionFilter({
                ...permissionData.filter,
                orderBy: sort?.length > 0 ? formatOrderBy(sort) : undefined
              })
            }}
            onLimitChange={(limit) => {
              setPermissionFilter({
                ...permissionData.filter,
                limit
              })
            }}
            onPageChange={(page) => {
              setPermissionFilter({
                ...permissionData.filter,
                page
              })
            }}
          />
        </div>
      </Card>
    </div>
  )
}

export default ListPermissionPage
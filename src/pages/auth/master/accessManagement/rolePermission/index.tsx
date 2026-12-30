import { useMemo, useEffect, useState } from 'react'
import moment from 'moment'
import { useForm, FormProvider } from 'react-hook-form'
import { useNavigate } from 'react-router'

import { formatOrderBy, parseOrderBy } from '~/lib/transformer'

import Access from '~/components/access'
import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Button from '~/components/button'
import Accordion from '~/components/accordion'
import Table, { type TColumn } from '~/components/table'
import Badge, { type BadgeVariant } from '~/components/badge'
import ActionButton from '~/components/table/actionButton'

import FormInput from '~/components/formInput'
import FormSelect from '~/components/formSelect'

import { useRoleStore } from '~/stores/role'
import type { TRole } from '~/features/role/types'
import {
  useGetListRole,
  // useDeleteRole
} from '~/features/role/hook'

import { type TFilterSchema } from '~/validators/global'

const ListRolePermissionPage = () => {
  const navigate = useNavigate()

  const roleData = useRoleStore((s) => s.role)
  const setRoleFilter = useRoleStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)

  const { isFetching } = useGetListRole(roleData.filter)

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      isActive: undefined
    }
  })

  const loadingState = useMemo(() => isFetching, [isFetching])

  const defaultSort = useMemo(
    () => roleData.filter?.orderBy ? parseOrderBy(roleData.filter?.orderBy) : [],
    [roleData.filter]
  )

  const onReset = () => {
    form.reset({
      search: '',
      isActive: undefined
    })
    setRoleFilter({
      ...roleData.filter,
      page: 1,
      limit: 10,
      search: '',
      isActive: undefined,
      orderBy: undefined
    })
  }

  const onSubmit = (data: TFilterSchema) => {
    setRoleFilter({
      ...roleData.filter,
      page: 1,
      search: data.search,
      isActive: data.isActive
    })
  }

  const columns = useMemo(() => {
    const cols: TColumn<TRole>[] = []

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
        id: 'configuration',
        header: 'Configuration',
        sortable: true,
        value: 'rolePermission',
        width: {
          value: 20,
          type: '%'
        },
        alignment: { content: { horizontal: 'middle' } },
        customRender: (val) => {
          const config: {
            variant: BadgeVariant,
            text: string
          } = val.rolePermission
              ? { variant: 'success', text: 'Configured' }
              : { variant: 'danger', text: 'Not Configured Yet' }

          return (
            <Badge variant={config.variant}>{config.text}</Badge>
          )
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
  }, [roleData.data])

  useEffect(() => {
    form.setValue('search', roleData?.filter?.search)
    form.setValue('isActive', roleData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Role Permission'}
        subtitle={'Role permission management'}
        data={
          [
            { title: 'Role Permission' }
          ]
        }
      />

      <Accordion title="Filter Role Permission" open={openFilter} onOpenChange={setOpenFilter}>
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
          <Table<TRole>
            withIncrement
            isLoading={loadingState}
            columns={columns}
            data={roleData.data ?? []}
            actionColumn={(item) => {
              return (
                <div className='flex flex-row items-center gap-2'>
                  <Access permissions={["rolepermission.view", "rolepermission.update"]}>
                    <ActionButton onClick={() => navigate(`/master/access-management/role-permission/update?roleId=${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>
                </div>
              )
            }}
            pagination={roleData?.pagination}
            defaultSort={defaultSort}
            onSortChange={(sort) => {
              setRoleFilter({
                ...roleData.filter,
                orderBy: sort?.length > 0 ? formatOrderBy(sort) : undefined
              })
            }}
            onLimitChange={(limit) => {
              setRoleFilter({
                ...roleData.filter,
                page: 1,
                limit
              })
            }}
            onPageChange={(page) => {
              setRoleFilter({
                ...roleData.filter,
                page
              })
            }}
          />
        </div>
      </Card>
    </div>
  )
}

export default ListRolePermissionPage
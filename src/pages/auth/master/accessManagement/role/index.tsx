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
import Confirmation from '~/components/confirmation'

import FormInput from '~/components/formInput'
import FormSelect from '~/components/formSelect'

import { useRoleStore } from '~/stores/role'
import type { TRole } from '~/features/role/types'
import {
  useGetListRole,
  useActivationRole,
  // useDeleteRole
} from '~/features/role/hook'

import { type TFilterSchema } from '~/validators/global'

const ListRolePage = () => {
  const navigate = useNavigate()

  const roleData = useRoleStore((s) => s.role)
  const setRoleFilter = useRoleStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)
  const [confirmActivation, setConfirmActivation] = useState<{
    data?: TRole,
    open: boolean
  }>({ data: undefined, open: false })

  const { isFetching } = useGetListRole(roleData.filter)
  const { mutate: setActivation, isPending: isUpdating } = useActivationRole()

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      isActive: undefined
    }
  })

  const loadingState = useMemo(() => isFetching || isUpdating, [isFetching, isUpdating])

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

  const onActivation = () => {
    const data = confirmActivation?.data
    if (!data?.id) return

    setActivation(
      {
        id: String(data.id),
        body: { isActive: !data.isActive },
      },
      {
        onSettled: () => setConfirmActivation({ data: undefined, open: false }),
      }
    )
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
  }, [roleData.data])

  useEffect(() => {
    form.setValue('search', roleData?.filter?.search)
    form.setValue('isActive', roleData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Role'}
        subtitle={'Role management'}
        data={
          [
            { title: 'Role' }
          ]
        }
      />

      <Access permissions={"role.create"}>
        <div className="w-full flex flex-row justify-end">
          <Tooltip label="Add New Role">
            <Button
              label={(
                <div className="flex flex-row gap-1">
                  {!loadingState && <span>+</span>}
                </div>
              )}
              isLoading={loadingState} disabled={loadingState}
              onClick={() => navigate('/master/access-management/role/create')}
            />
          </Tooltip>
        </div>
      </Access>

      <Accordion title="Filter Role " open={openFilter} onOpenChange={setOpenFilter}>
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
                  <Access permissions={["role.view", "role.update"]}>
                    <ActionButton onClick={() => navigate(`/master/access-management/role/update/${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>

                  {!item?.isActive && (
                    <Access permissions={"role.update"}>
                      <ActionButton
                        onClick={() => {
                          setConfirmActivation({
                            data: item,
                            open: true
                          })
                        }}
                        type="activation"
                        tooltip="Ubah Menjadi Active"
                      />
                    </Access>
                  )}

                  {item?.isActive && (
                    <Access permissions={"role.update"}>
                      <ActionButton
                        onClick={() => {
                          setConfirmActivation({
                            data: item,
                            open: true
                          })
                        }}
                        type="inactivation"
                        tooltip="Ubah Menjadi Inactive"
                      />
                    </Access>
                  )}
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

      <Confirmation
        type="question"
        open={confirmActivation?.open}
        title={confirmActivation?.data?.isActive ? "Set Inactive" : "Set Active"}
        message={(
          <div>Ubah status <b>{confirmActivation?.data?.name}</b> menjadi <b>{confirmActivation?.data?.isActive ? "Inactive" : "Active"}</b></div>
        )}
        onClose={() => {
          setConfirmActivation({
            data: undefined,
            open: false
          })
        }}
        onConfirm={() => onActivation()}
      />
    </div>
  )
}

export default ListRolePage
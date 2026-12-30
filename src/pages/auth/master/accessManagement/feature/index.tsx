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

import { useFeatureStore } from '~/stores/feature'
import type { TFeature } from '~/features/feature/types'
import {
  useGetListFeature,
  // useDeleteFeature
} from '~/features/feature/hook'

import { type TFilterSchema } from '~/validators/global'

const ListFeaturePage = () => {
  const navigate = useNavigate()

  const featureData = useFeatureStore((s) => s.feature)
  const setFeatureFilter = useFeatureStore((s) => s.setFilter)

  const [openFilter, setOpenFilter] = useState<boolean>(false)

  const { isFetching } = useGetListFeature(featureData.filter)

  const form = useForm<TFilterSchema>({
    defaultValues: {
      search: '',
      isActive: undefined
    }
  })

  const loadingState = useMemo(() => isFetching, [isFetching])

  const defaultSort = useMemo(
    () => featureData.filter?.orderBy ? parseOrderBy(featureData.filter?.orderBy) : [],
    [featureData.filter]
  )

  const onReset = () => {
    form.reset({
      search: '',
      isActive: undefined
    })
    setFeatureFilter({
      ...featureData.filter,
      page: 1,
      limit: 10,
      search: '',
      isActive: undefined,
      orderBy: undefined
    })
  }

  const onSubmit = (data: TFilterSchema) => {
    setFeatureFilter({
      ...featureData.filter,
      page: 1,
      search: data.search,
      isActive: data.isActive
    })
  }

  const columns = useMemo(() => {
    const cols: TColumn<TFeature>[] = []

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
  }, [featureData.data])

  useEffect(() => {
    form.setValue('search', featureData?.filter?.search)
    form.setValue('isActive', featureData?.filter?.isActive)
    setOpenFilter(true)
  }, [])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Feature'}
        subtitle={'Feature management'}
        data={
          [
            { title: 'Feature' }
          ]
        }
      />

      <Access permissions="feature.create">
        <div className="w-full flex flex-row justify-end">
          <Tooltip label="Add New Feature ">
            <Button
              label={(
                <div className="flex flex-row gap-1">
                  {!loadingState && <span>+</span>}
                </div>
              )}
              isLoading={loadingState} disabled={loadingState}
              onClick={() => navigate('/master/feature-management/feature/create')}
            />
          </Tooltip>
        </div>
      </Access>

      <Accordion title="Filter Feature " open={openFilter} onOpenChange={setOpenFilter}>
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
          <Table<TFeature>
            withIncrement
            isLoading={loadingState}
            columns={columns}
            data={featureData.data ?? []}
            actionColumn={(item) => {
              return (
                <div className='flex flex-row items-center gap-2'>
                  <Access permissions={["feature.view", "feature.update"]}>
                    <ActionButton onClick={() => navigate(`/master/feature-management/feature/update/${item.id}`)} type="edit" tooltip="Ubah" />
                  </Access>
                </div>
              )
            }}
            pagination={featureData?.pagination}
            defaultSort={defaultSort}
            onSortChange={(sort) => {
              setFeatureFilter({
                ...featureData.filter,
                orderBy: sort?.length > 0 ? formatOrderBy(sort) : undefined
              })
            }}
            onLimitChange={(limit) => {
              setFeatureFilter({
                ...featureData.filter,
                page: 1,
                limit
              })
            }}
            onPageChange={(page) => {
              setFeatureFilter({
                ...featureData.filter,
                page
              })
            }}
          />
        </div>
      </Card>
    </div>
  )
}

export default ListFeaturePage
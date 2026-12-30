import { useState, useMemo, useEffect } from 'react'
import { useForm, FormProvider, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from 'react-router'

import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Button from '~/components/button'
import Confirmation from '~/components/confirmation'

import FormInput from '~/components/formInput'
import FormToggle from '~/components/formToggle'

import {
  updatePermissionSchema,
  type TUpdatePermissionSchema
} from '~/validators/permission'

import {
  useDetailPermission,
  useUpdatePermission,
} from '~/features/permission/hook'

const defaultValues = {
  name: '',
  code: '',
  isActive: true
}

const FormPermissionPage = () => {
  const { id } = useParams<{ id: string }>()

  const [showConfirmSubmit, setShowConfirmSubmit] = useState<boolean>(false)

  const { data: detailData, isLoading: isLoadingDetail } = useDetailPermission(id!, { enabled: !!id })
  const { mutate: updatePermission, isPending: isUpdating } = useUpdatePermission()

  const isLoading = useMemo(() => isLoadingDetail || isUpdating, [isLoadingDetail, isUpdating])

  const form = useForm<TUpdatePermissionSchema>({
    mode: 'onChange',
    resolver: zodResolver(updatePermissionSchema),
    defaultValues
  })

  const mapDetailToForm = (detail: NonNullable<typeof detailData>): TUpdatePermissionSchema => ({
    name: detail.name ?? '',
    code: detail.code ?? '',
    isActive: Boolean(detail.isActive),
  })

  const handleFieldErrors = (error: any) => {
    const fieldErrors = error?.response?.data?.field?.array
    if (fieldErrors?.length) {
      for (const item of fieldErrors) {
        const field = item.field as FieldPath<TUpdatePermissionSchema>
        form.setError(field, { type: 'custom', message: item.message })
      }
    }
  }

  const onSubmit = () => setShowConfirmSubmit(true)

  const onReset = () => {
    if (detailData) {
      form.reset(mapDetailToForm(detailData))
    } else {
      form.reset(defaultValues)
    }
  }

  const onConfirmSubmit = () => {
    const data = form.getValues()
    updatePermission({ id: String(id), body: data }, {
      onSuccess: () => form.reset(defaultValues),
      onError: handleFieldErrors,
      onSettled: () => setShowConfirmSubmit(false),
    })
  }

  useEffect(() => {
    if (detailData) {
      form.reset(mapDetailToForm(detailData))
    }
  }, [detailData, form])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Edit Permission'}
        subtitle={'Permission management'}
        data={
          [
            { title: 'Permission', path: '/master/access-management/permission' },
            { title: 'Edit' },
          ]
        }
      />

      <Card>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full flex flex-col gap-3 md:gap-5">
            <div className="w-full">
              <FormInput name="name" label="Name" required placeholder="Sample: Download, Upload, Export" disabled={isLoading} />
            </div>
            <div className="w-full">
              <FormInput name="code" label="Code" required placeholder="Automatic from name" disabled />
            </div>
            <div className="w-full">
              <FormToggle name="isActive" label="Status" disabled={isLoading} />
            </div>

            <div className="w-full flex flex-row gap-3 md:gap-5 justify-end">
              <Button
                label="Reset"
                type="reset"
                variant="reset"
                isLoading={isLoading}
                disabled={isLoading}
                onClick={onReset}
              />

              <Button
                label="Update"
                type="submit"
                isLoading={isLoading}
                disabled={isLoading}
              />
            </div>
          </form>
        </FormProvider>

        <Confirmation
          open={showConfirmSubmit}
          type="question"
          title={'Update Permission'}
          message={'Update the data now?'}
          isLoading={isLoading}
          onClose={() => setShowConfirmSubmit(false)}
          onConfirm={onConfirmSubmit}
        />
      </Card>

    </div>
  )
}

export default FormPermissionPage
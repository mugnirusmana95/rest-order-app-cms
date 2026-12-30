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
  updateFeatureSchema,
  type TUpdateFeatureSchema
} from '~/validators/feature'

import {
  useDetailFeature,
  useUpdateFeature,
} from '~/features/feature/hook'

const defaultValues = {
  name: '',
  code: '',
  isActive: true
}

const FormFeaturePage = () => {
  const { id } = useParams<{ id: string }>()

  const [showConfirmSubmit, setShowConfirmSubmit] = useState<boolean>(false)

  const { data: detailData, isLoading: isLoadingDetail } = useDetailFeature(id!, { enabled: !!id })
  const { mutate: updateFeature, isPending: isUpdating } = useUpdateFeature()

  const isLoading = useMemo(() => isLoadingDetail || isUpdating, [isLoadingDetail, isUpdating])

  const form = useForm<TUpdateFeatureSchema>({
    mode: 'onChange',
    resolver: zodResolver(updateFeatureSchema),
    defaultValues
  })

  const mapDetailToForm = (detail: NonNullable<typeof detailData>): TUpdateFeatureSchema => ({
    name: detail.name ?? '',
    code: detail.code ?? '',
    isActive: Boolean(detail.isActive),
  })

  const handleFieldErrors = (error: any) => {
    const fieldErrors = error?.response?.data?.field?.array
    if (fieldErrors?.length) {
      for (const item of fieldErrors) {
        const field = item.field as FieldPath<TUpdateFeatureSchema>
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
    updateFeature({ id: String(id), body: data }, {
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
        title={'Edit Feature'}
        subtitle={'Feature management'}
        data={
          [
            { title: 'Feature', path: '/master/access-management/feature' },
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
          title={'Update Feature'}
          message={'Update the data now?'}
          isLoading={isLoading}
          onClose={() => setShowConfirmSubmit(false)}
          onConfirm={onConfirmSubmit}
        />
      </Card>

    </div>
  )
}

export default FormFeaturePage
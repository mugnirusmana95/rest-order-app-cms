import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { FormProvider, useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { formatNumber } from '~/lib/transformer'

import Card from '~/components/card'
import Button from '~/components/button'
import Breadcrumb from '~/components/breadcrumb'
import Confirmation from '~/components/confirmation'

import FormInput from '~/components/formInput'
import FormSelectMenuMeta from '~/components/formSelectMenuMeta'
import FormToggle from '~/components/formToggle'

import {
  updateMenuMetaOptionSchema,
  type TUpdateMenuMetaOptionSchema,
  type TUpdateMenuMetaOptionPayload,
} from '~/validators/menuMetaOption'

import {
  useDetailMenuMetaOption,
  useUpdateMenuMetaOption,
} from '~/features/menuMetaOption/hook'

const defaultValues: TUpdateMenuMetaOptionSchema = {
  name: '',
  menuMetaId: undefined,
  additionalPrice: '0',
  isActive: true,
}

const UpdateMenuMetaOptionPage = () => {
  const { id } = useParams<{ id: string }>()

  const [pendingPayload, setPendingPayload] =
    useState<TUpdateMenuMetaOptionPayload | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)

  const form = useForm<TUpdateMenuMetaOptionSchema>({
    mode: 'onSubmit',
    resolver: zodResolver(updateMenuMetaOptionSchema),
    defaultValues,
  })

  const {
    data: detailResponse,
    isLoading: isLoadingDetail,
  } = useDetailMenuMetaOption(String(id))

  const {
    mutateAsync: updateMenuMetaOption,
    isPending: isSubmitting,
  } = useUpdateMenuMetaOption()

  const detailData = detailResponse
  const isDisabled = isLoadingDetail || isSubmitting

  const setFormValuesFromDetail = () => {
    if (!detailData) return

    form.reset({
      name: detailData.name ?? '',
      menuMetaId: detailData.menuMeta ?? undefined,
      additionalPrice: formatNumber(String(detailData.additionalPrice ?? 0)),
      isActive: detailData.isActive ?? true,
    })
  }

  useEffect(() => {
    setFormValuesFromDetail()
  }, [detailData])

  const onSubmit = (values: TUpdateMenuMetaOptionSchema) => {
    const payload: TUpdateMenuMetaOptionPayload = {
      name: values.name.trim(),
      menuMetaId: values.menuMetaId?.id,
      additionalPrice: Number(values.additionalPrice),
      isActive: values.isActive,
    }

    setPendingPayload(payload)
    setShowConfirm(true)
  }

  const handleConfirmUpdate = async () => {
    if (!id || !pendingPayload) return

    try {
      await updateMenuMetaOption({
        id,
        body: pendingPayload,
      })

      setShowConfirm(false)
      setPendingPayload(null)
      // navigate('/master/menu-management/menu-meta-option')
    } catch (error: any) {
      setShowConfirm(false)

      const fieldErrors = error?.response?.data?.errors
      if (fieldErrors && typeof fieldErrors === 'object') {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          form.setError(field as FieldPath<TUpdateMenuMetaOptionSchema>, {
            type: 'server',
            message: Array.isArray(message) ? String(message[0]) : String(message),
          })
        })
      }
    }
  }

  const onReset = () => {
    if (detailData) {
      setFormValuesFromDetail()
    } else {
      form.reset(defaultValues)
    }
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title="Edit Menu Meta Option"
        subtitle="Menu meta option management"
        data={[
          { title: 'Menu Meta Option', path: '/master/menu-management/menu-meta-option' },
          { title: 'Edit' },
        ]}
      />

      <Card>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full flex flex-col gap-5">
            <div className="w-full">
              <FormInput
                name="name"
                label="Name"
                required
                disabled={isDisabled}
                placeholder="Sample: Size, Spicy Level, etc..."
              />
            </div>

            <FormSelectMenuMeta
              name="menuMetaId"
              label="Menu Meta"
              required
              disabled={isDisabled}
              placeholder="Select menu meta"
            />

            <div className="w-full">
              <FormInput
                name="additionalPrice"
                label="Additional Price"
                required
                disabled={isDisabled}
                iconLeft="Rp"
                mask={formatNumber}
                placeholder="Sample: 10.000, etc..."
              />
            </div>

            <FormToggle
              name="isActive"
              label="Status"
              disabled={isDisabled}
            />

            <div className="w-full flex flex-row gap-5 justify-end">
              <Button
                type="reset"
                label="Reset"
                variant="reset"
                onClick={onReset}
                isLoading={isSubmitting}
                disabled={isDisabled}
              />
              <Button
                type="submit"
                label="Update"
                isLoading={isSubmitting}
                disabled={isDisabled}
              />
            </div>
          </form>
        </FormProvider>
      </Card>

      <Confirmation
        open={showConfirm}
        title="Update Menu Meta Option"
        message="Are you sure you want to update this menu meta option?"
        isLoading={isSubmitting}
        onClose={() => {
          if (isSubmitting) return
          setShowConfirm(false)
          setPendingPayload(null)
        }}
        onConfirm={handleConfirmUpdate}
      />
    </div>
  )
}

export default UpdateMenuMetaOptionPage
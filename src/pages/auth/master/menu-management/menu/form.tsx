import { useEffect, useState, useMemo } from 'react'
import { useParams } from 'react-router'
import { FormProvider, useForm, type FieldPath, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { slugify, formatNumber, calculatePercent } from '~/lib/transformer'

import Card from '~/components/card'
import Button from '~/components/button'
import Breadcrumb from '~/components/breadcrumb'
import Confirmation from '~/components/confirmation'
import ImageRender from '~/components/imageRender'

import FormInput from '~/components/formInput'
import FormSlider from '~/components/formSlider'
import FormSelectMenuCategory from '~/components/formSelectMenuCategory'
import FormCheckbox from '~/components/formCheckbox'
import FormFile from '~/components/formFileInput'
import FormTextarea from '~/components/formTextArea'

import {
  createMenuSchema,
  updateMenuSchema,
  type TCreateMenuPayload,
  type TUpdateMenuSchema,
  type TUpdateMenuPayload,
} from '~/validators/menu'

import {
  useCreateMenu,
  useDetailMenu,
  useUpdateMenu,
} from '~/features/menu/hook'

const defaultValues: TUpdateMenuSchema = {
  categoryId: undefined,
  name: '',
  slug: '',
  basePrice: '0',
  realPrice: '0',
  image: undefined,
  isActive: true,
}

const FormMenuPage = () => {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)

  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)

  const { data: detailData, isLoading: isLoadingDetail } = useDetailMenu(id ?? '', {
    enabled: isEdit,
  })
  const { mutate: createMenu, isPending: isCreating } = useCreateMenu()
  const { mutate: updateMenu, isPending: isUpdating } = useUpdateMenu()

  const isSubmitting = isCreating || isUpdating
  const isDisabled = isSubmitting || (isEdit && isLoadingDetail)

  const form = useForm<TUpdateMenuSchema>({
    mode: 'onChange',
    resolver: zodResolver(
      isEdit ? updateMenuSchema : createMenuSchema
    ) as Resolver<TUpdateMenuSchema>,
    defaultValues,
  })

  const formName = form.watch('name')
  const formBasePrice = form.watch('basePrice')
  const formRealPrice = form.watch('realPrice')
  const formIsActive = form.watch('isActive')

  const discount = useMemo(() => {
    const disc = calculatePercent(formBasePrice, formRealPrice)
    if (disc > 0 && Number(formRealPrice) > 0) return `( Discount: ${disc}% )`
    if (disc === 100) return `( Free )`
    return '( No Discount )'
  }, [formBasePrice, formRealPrice])

  const numericBasePrice = useMemo(() => {
    return Number(String(formBasePrice ?? '0').replace(/\D/g, '')) || 0
  }, [formBasePrice])

  const mapDetailToForm = (detail: NonNullable<typeof detailData>): TUpdateMenuSchema => ({
    name: detail.name ?? '',
    slug: detail.slug ?? '',
    categoryId: detail?.menuCategory ?? undefined,
    basePrice: detail.basePrice !== undefined && detail.basePrice !== null
      ? String(detail.basePrice)
      : '0',
    realPrice: detail.realPrice !== undefined && detail.realPrice !== null
      ? String(detail.realPrice)
      : '0',
    isActive: Boolean(detail.isActive),
    description: detail?.description ?? ''
  })

  const handleFieldErrors = (error: any) => {
    const fieldErrors = error?.response?.data?.field?.array
    if (fieldErrors?.length) {
      for (const item of fieldErrors) {
        const field = item.field as FieldPath<TUpdateMenuSchema>
        form.setError(field, { type: 'custom', message: item.message })
      }
    }
  }

  const onSubmit = () => setShowConfirmSubmit(true)

  const onReset = () => {
    if (isEdit && detailData) {
      form.reset(mapDetailToForm(detailData))
    } else {
      form.reset(defaultValues)
    }
  }

  const onConfirmSubmit = () => {
    const data = form.getValues()

    const basePayload = {
      ...data,
      categoryId: data?.categoryId?.id ?? '',
      basePrice: Number(String(data.basePrice ?? '0').replace(/\D/g, '')) || 0,
      realPrice: Number(String(data.realPrice ?? '0').replace(/\D/g, '')) || 0,
    }

    if (isEdit && id) {
      const payload: TUpdateMenuPayload = basePayload

      updateMenu(
        { id, body: payload },
        {
          onError: handleFieldErrors,
          onSettled: () => setShowConfirmSubmit(false),
        },
      )
    } else {
      if (!basePayload.image) return // guard aman untuk TypeScript

      const payload: TCreateMenuPayload = {
        ...basePayload,
        image: basePayload.image,
      }

      createMenu(payload, {
        onSuccess: () => form.reset(defaultValues),
        onError: handleFieldErrors,
        onSettled: () => setShowConfirmSubmit(false),
      })
    }
  }

  useEffect(() => {
    if (isEdit && detailData) {
      form.reset(mapDetailToForm(detailData))
    }
  }, [isEdit, detailData, form])

  useEffect(() => {
    if (!isEdit) {
      const isDirty = form.getFieldState('name').isDirty
      if (!isDirty && !formName) return

      form.setValue('slug', slugify(formName ?? ''), {
        shouldValidate: isDirty || Boolean(formName),
      })
    }
  }, [formName, form, isEdit])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={isEdit ? 'Edit Menu ' : 'Add Menu '}
        subtitle="Menu  management"
        data={[
          { title: 'Menu ', path: '/master/menu-management/menu' },
          { title: isEdit ? 'Edit' : 'Add' },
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

            <div className="w-full">
              <FormInput
                name="slug"
                label="Slug"
                required
                disabled
                placeholder="Automatic from name"
              />
            </div>

            <FormSelectMenuCategory name="categoryId" control={form.control} label="Menu Category" clearable />

            <div className="w-full">
              <FormInput
                name="basePrice"
                label={`Base Price ${discount}`}
                required
                mask={formatNumber}
                keepMask={false}
                disabled={isDisabled}
                iconLeft={'Rp'}
                placeholder="Sample: 25.000"
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '')
                  form.setValue('realPrice', raw || '0', { shouldValidate: true })
                }}
              />
            </div>

            <div className="w-full">
              <FormSlider
                name="realPrice"
                label="Real Price"
                max={numericBasePrice}
                min={0}
                step={500}
                badge="Rp"
                formatValue={(val) => formatNumber(val)}
                disabled={isDisabled || numericBasePrice === 0}
              />
            </div>

            {isEdit && detailData?.fileId && (
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-theme-text">Current Image</span>
                <div className="h-28 w-28 overflow-hidden rounded border border-theme-border">
                  <ImageRender fileId={detailData.fileId} alt={detailData.name} />
                </div>
              </div>
            )}

            <FormFile
              name="image"
              label={isEdit ? 'Replace Image (Optional)' : 'Image'}
              required={!isEdit}
              disabled={isDisabled}
              accept={['JPG', 'PNG', 'JPEG']}
              helperText={isEdit ? 'Biarkan kosong jika tidak ingin mengganti gambar.' : undefined}
            />

            <FormCheckbox
              name="isActive"
              label={`Status ${formIsActive ? '(Active)' : '(Inactive)'}`}
              disabled={isDisabled}
            />

            <div className="w-full">
              <FormTextarea
                name="description"
                label="Description"
                placeholder="Describe about the category name (optional)"
                disabled={isDisabled}
              />
            </div>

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
                label={isEdit ? 'Update' : 'Save'}
                isLoading={isSubmitting}
                disabled={isDisabled}
              />
            </div>
          </form>
        </FormProvider>
      </Card>

      <Confirmation
        open={showConfirmSubmit}
        type="question"
        title={isEdit ? 'Update Menu ' : 'Save Menu '}
        message={isEdit ? 'Update the data now?' : 'Save the data now?'}
        isLoading={isSubmitting}
        onClose={() => setShowConfirmSubmit(false)}
        onConfirm={onConfirmSubmit}
      />
    </div>
  )
}

export default FormMenuPage
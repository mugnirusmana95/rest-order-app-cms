import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { FormProvider, useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { slugify } from '~/lib/transformer'

import Card from '~/components/card'
import Button from '~/components/button'
import Breadcrumb from '~/components/breadcrumb'
import Confirmation from '~/components/confirmation'
import ImageRender from '~/components/imageRender'

import FormInput from '~/components/formInput'
import FormFile from '~/components/formFileInput'
import FormToggle from '~/components/formToggle'
import FormTextarea from '~/components/formTextArea'

import {
  createMenuCategorySchema,
  updateMenuCategorySchema,
  type TCreateMenuCategorySchema,
  type TUpdateMenuCategorySchema,
} from '~/validators/menuCategory'

import {
  useCreateMenuCategory,
  useDetailMenuCategory,
  useUpdateMenuCategory,
} from '~/features/menuCategory/hook'

const defaultValues: TUpdateMenuCategorySchema = {
  name: '',
  slug: '',
  image: undefined,
  isActive: true,
  description: '',
}

const FormMenuCategoryPage = () => {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)

  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)

  const { data: detailData, isLoading: isLoadingDetail } = useDetailMenuCategory(id ?? '', { enabled: isEdit, })
  const { mutate: createMenuCategory, isPending: isCreating } = useCreateMenuCategory()
  const { mutate: updateMenuCategory, isPending: isUpdating } = useUpdateMenuCategory()

  const isSubmitting = isCreating || isUpdating
  const isDisabled = isSubmitting || (isEdit && isLoadingDetail)

  const form = useForm<TUpdateMenuCategorySchema>({
    mode: 'onChange',
    resolver: zodResolver(isEdit ? updateMenuCategorySchema : createMenuCategorySchema),
    defaultValues,
  })

  const formName = form.watch('name')
  const formIsActive = form.watch('isActive')

  const handleFieldErrors = (error: any) => {
    const fieldErrors = error?.response?.data?.field?.array
    if (fieldErrors?.length) {
      for (const item of fieldErrors) {
        const field = item.field as FieldPath<TUpdateMenuCategorySchema>
        form.setError(field, { type: 'custom', message: item.message })
      }
    }
  }

  const onSubmit = () => setShowConfirmSubmit(true)

  const onConfirmSubmit = () => {
    const data = form.getValues()

    if (isEdit && id) {
      updateMenuCategory(
        { id, body: data },
        {
          onError: handleFieldErrors,
          onSettled: () => setShowConfirmSubmit(false),
        },
      )
    } else {
      createMenuCategory(data as TCreateMenuCategorySchema, {
        onSuccess: () => form.reset(defaultValues),
        onError: handleFieldErrors,
        onSettled: () => setShowConfirmSubmit(false),
      })
    }
  }

  useEffect(() => {
    if (isEdit && detailData) {
      form.reset({
        name: detailData.name ?? '',
        slug: detailData.slug ?? '',
        image: undefined,
        isActive: Boolean(detailData.isActive),
        description: detailData.description ?? '',
      })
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
        title={isEdit ? 'Edit Menu Category' : 'Add Menu Category'}
        subtitle="Menu category management"
        data={[
          { title: 'Menu Category', path: '/master/menu-management/menu-category' },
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
                placeholder="Sample: Food, Drink, Dessert, Bakery, etc..."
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

            {/* Preview gambar lama saat mode Edit */}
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

            <FormToggle
              name="isActive"
              label={`Status ${formIsActive ? '(Active)' : '(Inactive)'}`}
              disabled={isDisabled}
            />

            {/* <FormCheckbox
              name="isActive"
              label={`Status ${formIsActive ? '(Active)' : '(Inactive)'}`}
              disabled={isDisabled}
            /> */}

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
                onClick={() =>
                  isEdit && detailData
                    ? form.reset({
                      name: detailData.name ?? '',
                      slug: detailData.slug ?? '',
                      image: undefined,
                      isActive: Boolean(detailData.isActive),
                      description: detailData.description ?? '',
                    })
                    : form.reset(defaultValues)
                }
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
        title={isEdit ? 'Update Menu Category' : 'Save Menu Category'}
        message={isEdit ? 'Update the data now?' : 'Save the data now?'}
        isLoading={isSubmitting}
        onClose={() => setShowConfirmSubmit(false)}
        onConfirm={onConfirmSubmit}
      />
    </div>
  )
}

export default FormMenuCategoryPage
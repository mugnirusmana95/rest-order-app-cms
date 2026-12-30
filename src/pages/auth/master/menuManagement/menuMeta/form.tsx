import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { FormProvider, useForm, useFieldArray, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FaRegTrashAlt } from 'react-icons/fa'
import { MdOutlineDragIndicator } from 'react-icons/md'

import { formatNumber } from '~/lib/transformer'

import Card from '~/components/card'
import Button from '~/components/button'
import Breadcrumb from '~/components/breadcrumb'
import Confirmation from '~/components/confirmation'
import { SortableList, SortableItem } from '~/components/sortable'

import FormInput from '~/components/formInput'
import FormCheckbox from '~/components/formCheckbox'

import {
  createMenuMetaSchema,
  updateMenuMetaSchema,
  type TCreateMenuMetaPayload,
  type TUpdateMenuMetaSchema,
  type TUpdateMenuMetaPayload,
} from '~/validators/menuMeta'

import {
  useCreateMenuMeta,
  useDetailMenuMeta,
  useUpdateMenuMeta,
} from '~/features/menuMeta/hook'

const defaultOptions = {
  id: '',
  name: '',
  additionalPrice: '0',
  sequence: 0,
  isActive: true,
}

const defaultValues: TUpdateMenuMetaSchema = {
  name: '',
  isActive: true,
  options: [{ ...defaultOptions }],
}

const FormMenuMetaPage = () => {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)

  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)

  const { data: detailData, isLoading: isLoadingDetail } = useDetailMenuMeta(id ?? '', {
    enabled: isEdit,
  })
  const { mutate: createMenuMeta, isPending: isCreating } = useCreateMenuMeta()
  const { mutate: updateMenuMeta, isPending: isUpdating } = useUpdateMenuMeta()

  const isSubmitting = isCreating || isUpdating
  const isDisabled = isSubmitting || (isEdit && isLoadingDetail)

  const form = useForm<TUpdateMenuMetaSchema>({
    mode: 'onSubmit',
    resolver: zodResolver(isEdit ? updateMenuMetaSchema : createMenuMetaSchema),
    defaultValues,
  })

  const { fields: optionList, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'options',
    keyName: 'fieldKey',
  })

  const formIsActive = form.watch('isActive')

  const mapDetailToForm = (detail: NonNullable<typeof detailData>): TUpdateMenuMetaSchema => ({
    name: detail.name ?? '',
    isActive: Boolean(detail.isActive),
    options:
      detail.menuMetaOptions?.length > 0
        ? detail.menuMetaOptions.map((opt, idx) => ({
          id: opt.id ?? '',
          name: opt.name ?? '',
          additionalPrice:
            opt.additionalPrice !== undefined && opt.additionalPrice !== null
              ? String(opt.additionalPrice)
              : '0',
          sequence: opt.sequence ?? idx + 1,
          isActive: Boolean(opt.isActive),
        }))
        : [{ ...defaultOptions }],
  })

  const handleFieldErrors = (error: any) => {
    const fieldErrors = error?.response?.data?.field?.array
    if (fieldErrors?.length) {
      for (const item of fieldErrors) {
        const field = item.field as FieldPath<TUpdateMenuMetaSchema>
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

    const mappedOptions = data.options.map((item, index) => ({
      ...item,
      sequence: index + 1,
      additionalPrice: Number(String(item.additionalPrice ?? '0').replace(/\D/g, '')) || 0,
    }))

    if (isEdit && id) {
      const payload: TUpdateMenuMetaPayload = {
        ...data,
        options: mappedOptions,
      }

      updateMenuMeta(
        { id, body: payload },
        {
          onError: handleFieldErrors,
          onSettled: () => setShowConfirmSubmit(false),
        },
      )
    } else {
      const payload: TCreateMenuMetaPayload = {
        ...data,
        options: mappedOptions.map(({ id: _id, ...rest }) => rest),
      }

      createMenuMeta(payload, {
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

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={isEdit ? 'Edit Menu Meta' : 'Add Menu Meta'}
        subtitle="Menu meta management"
        data={[
          { title: 'Menu Meta', path: '/master/menu-management/menu-meta' },
          { title: isEdit ? 'Edit' : 'Add' },
        ]}
      />

      <Card>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full flex-col gap-6">
            {/* Informasi Utama Menu Meta */}
            <div className="flex w-full flex-col gap-4 md:flex-row md:items-end md:gap-5">
              <div className="w-full flex-1">
                <FormInput
                  name="name"
                  label="Name"
                  required
                  disabled={isDisabled}
                  placeholder="Sample: Size, Spicy Level, etc..."
                />
              </div>

              <div className="shrink-0 pb-1 md:pb-2.5">
                <FormCheckbox
                  name="isActive"
                  label={`Status ${formIsActive ? '(Active)' : '(Inactive)'}`}
                  disabled={isDisabled}
                />
              </div>
            </div>

            {/* Daftar Options */}
            <div className="flex w-full flex-col gap-4 border-t border-theme-border pt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-0.5">
                  <div className="flex flex-row items-center gap-1">
                    <span className="text-base font-bold text-theme-text">Options</span>
                    <span className="text-danger">*</span>
                  </div>
                  <span className="text-xs text-theme-text-muted flex flex-wrap items-center gap-1">
                    Drag icon <MdOutlineDragIndicator size={12} /> untuk mengubah urutan tampilan meta option ({optionList.length} item)
                  </span>
                </div>

                <Button
                  type="button"
                  label="Add New Option"
                  disabled={isDisabled}
                  onClick={() => append({ ...defaultOptions })}
                />
              </div>

              <SortableList
                items={optionList.map((item) => item.fieldKey)}
                onMove={move}
              >
                <div className="flex w-full flex-col gap-4">
                  {optionList?.map((item, index) => {
                    const formOptionIsActive = form.watch(`options.${index}.isActive`)
                    const optionId = form.watch(`options.${index}.id`)
                    const order = index + 1

                    return (
                      <SortableItem
                        key={item.fieldKey}
                        id={item.fieldKey}
                        disabled={isDisabled}
                      >
                        {({ attributes, listeners }) => (
                          <div className="w-full overflow-hidden rounded-lg border border-theme-border bg-theme-surface transition-colors duration-300">
                            {/* Header Item */}
                            <div className="flex items-center justify-between gap-3 border-b border-theme-border bg-theme-hover/60 px-3 py-2 md:px-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  {...attributes}
                                  {...listeners}
                                  disabled={isDisabled}
                                  title="Drag to reorder"
                                  className="cursor-grab touch-none select-none rounded p-1 text-theme-text-secondary transition-colors hover:bg-theme-hover hover:text-theme-text active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <MdOutlineDragIndicator size={18} />
                                </button>

                                <span className="text-sm font-semibold text-theme-text">
                                  Option #{order}
                                </span>
                              </div>

                              <div className="flex items-center gap-3">
                                <FormCheckbox
                                  name={`options.${index}.isActive`}
                                  label={`Status ${formOptionIsActive ? '(Active)' : '(Inactive)'}`}
                                  disabled={isDisabled}
                                />

                                {index > 0 && (
                                  <button
                                    type="button"
                                    disabled={isDisabled}
                                    onClick={() => remove(index)}
                                    title={`Delete option ${order}`}
                                    className="cursor-pointer rounded-md p-1.5 text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    <FaRegTrashAlt size={14} />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Body Item */}
                            <div className="grid w-full grid-cols-1 gap-4 p-3 md:grid-cols-2 md:gap-5 md:p-5">
                              <div className="w-full">
                                <FormInput
                                  name={`options.${index}.name`}
                                  label={`Name ${order}`}
                                  required
                                  disabled={isDisabled}
                                  placeholder="Sample: Large, Medium, Small, etc..."
                                />
                              </div>

                              <div className="w-full">
                                <FormInput
                                  name={`options.${index}.additionalPrice`}
                                  label={`Additional Price ${order}`}
                                  required
                                  disabled={isDisabled}
                                  mask={formatNumber}
                                  keepMask={false}
                                  iconLeft="Rp"
                                  placeholder="Sample: 1.000, 2.000, 5.000, etc..."
                                />
                              </div>

                              {isEdit && optionId && (
                                <div className="w-full md:col-span-2">
                                  <FormInput
                                    name={`options.${index}.id`}
                                    label={`ID ${order}`}
                                    required
                                    disabled
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </SortableItem>
                    )
                  })}
                </div>
              </SortableList>
            </div>

            {/* Footer Actions */}
            <div className="flex w-full flex-row items-center justify-end gap-3 border-t border-theme-border pt-4">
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
        title={isEdit ? 'Update Menu Meta' : 'Save Menu Meta'}
        message={isEdit ? 'Update the data now?' : 'Save the data now?'}
        isLoading={isSubmitting}
        onClose={() => setShowConfirmSubmit(false)}
        onConfirm={onConfirmSubmit}
      />
    </div>
  )
}

export default FormMenuMetaPage
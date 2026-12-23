import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { FormProvider, useForm, useFieldArray, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MdOutlineDragIndicator } from "react-icons/md"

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
    keyName: 'fieldKey', // supaya `item.id` tidak tertimpa id internal React Hook Form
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

            <FormCheckbox
              name="isActive"
              label={`Status ${formIsActive ? '(Active)' : '(Inactive)'}`}
              disabled={isDisabled}
            />

            <div className="w-full flex flex-col gap-5">
              <div className="w-full flex flex-row items-end justify-between">
                <div className="w-fit flex flex-row gap-1">
                  <span>Options</span>
                  <span className="text-danger">*</span>
                </div>
                <div className="w-full flex flex-row justify-end">
                  <Button
                    type="button"
                    label="ADD NEW OPTION"
                    disabled={isDisabled}
                    onClick={() => append({ ...defaultOptions })}
                  />
                </div>
              </div>

              <SortableList
                items={optionList.map((item) => item.fieldKey)}
                onMove={move}
              >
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
                        <div className="w-full flex flex-row gap-3 items-start border border-theme-border rounded p-5 bg-theme-surface">
                          <button
                            type="button"
                            {...attributes}
                            {...listeners}
                            disabled={isDisabled}
                            title="Drag to reorder"
                            className="mt-6 touch-none cursor-grab active:cursor-grabbing select-none rounded p-1 text-theme-text-secondary hover:text-theme-text disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <MdOutlineDragIndicator />
                          </button>

                          <div className="w-full flex flex-col gap-5">
                            <div className="w-full flex flex-col md:flex-row gap-5">
                              <div className="w-full">
                                <FormInput
                                  name={`options.${index}.name`}
                                  label={`Name ${order}`}
                                  required
                                  disabled={isDisabled}
                                  placeholder="Sample: Large, Medium, Small, etc..."
                                />
                              </div>

                              {isEdit && optionId && (
                                <div className="w-full">
                                  <FormInput
                                    name={`options.${index}.id`}
                                    label={`ID ${order}`}
                                    required
                                    disabled
                                  />
                                </div>
                              )}
                            </div>

                            <div className="w-full">
                              <FormInput
                                name={`options.${index}.additionalPrice`}
                                label={`Additional Price ${order}`}
                                required
                                disabled={isDisabled}
                                mask={formatNumber}
                                keepMask={false}
                                iconLeft={'Rp'}
                                placeholder="Sample: 1.000, 2.000, 5.000, etc..."
                              />
                            </div>

                            <div className="w-full flex flex-col md:flex-row items-end justify-end md:justify-between gap-5">
                              <div className="w-full md:w-fit whitespace-nowrap">
                                <FormCheckbox
                                  name={`options.${index}.isActive`}
                                  label={`Status ${order} ${formOptionIsActive ? '(Active)' : '(Inactive)'}`}
                                  disabled={isDisabled}
                                />
                              </div>

                              {index > 0 && (
                                <Button
                                  type="button"
                                  variant="danger"
                                  disabled={isDisabled}
                                  label={`DELETE OPTION ${order}`}
                                  onClick={() => remove(index)}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </SortableItem>
                  )
                })}
              </SortableList>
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
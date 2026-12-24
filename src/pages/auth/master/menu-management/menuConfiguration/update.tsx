import { useEffect, useState, useMemo } from 'react'
import { useParams } from 'react-router'
import { FormProvider, useForm, useFieldArray, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { AxiosError } from 'axios'
import { FaRegTrashAlt } from 'react-icons/fa'
import { MdOutlineDragIndicator } from 'react-icons/md'

import type { ApiErrorResponse } from '~/lib/api-types'
import { calculatePercent, formatNumber } from '~/lib/transformer'
import type { TMenu } from '~/features/menu/types'

import Card from '~/components/card'
import Button from '~/components/button'
import Breadcrumb from '~/components/breadcrumb'
import Badge from '~/components/badge'
import Confirmation from '~/components/confirmation'
import ImageRender from '~/components/imageRender'
import { SortableList, SortableItem } from '~/components/sortable'

import FormSelectMenuMeta from '~/components/formSelectMenuMeta'
import FormToggle from '~/components/formToggle'
import FormCheckbox from '~/components/formCheckbox'
import FormSlider from '~/components/formSlider'
import FormTextarea from '~/components/formTextArea'

import {
  useDetailMenuConfiguration,
  useUpdateMenuConfiguration,
} from '~/features/menuConfiguration/hook'

import {
  updateMenuConfigurationSchema,
  type TUpdateMenuConfigurationPayload,
  type TUpdateMenuConfigurationSchema,
} from '~/validators/menuConfiguration'

const defaultConfigurations = {
  id: undefined,
  inputType: '1',
  minSelect: '0',
  maxSelect: '1',
  menuMetaId: undefined,
  description: undefined,
}

const defaultValues: TUpdateMenuConfigurationSchema = {
  isActive: false,
  configurations: [defaultConfigurations],
}

const mapDetailToForm = (detail: TMenu): TUpdateMenuConfigurationSchema => ({
  isActive: Boolean(detail.isActive),
  configurations:
    detail.menuConfigurations?.length > 0
      ? detail.menuConfigurations.map((cfg) => {
        return {
          id: cfg.id ?? undefined,
          menuMetaId: cfg.menuMeta
            ? {
              id: cfg.menuMeta.id,
              name: cfg.menuMeta.name,
              menuMetaOptions: cfg.menuMeta.menuMetaOptions ?? [],
            }
            : undefined,
          inputType: String(cfg.inputType ?? '1'),
          minSelect: String(cfg.minSelect ?? '0'),
          maxSelect: String(cfg.maxSelect ?? '0'),
          description: cfg.description ?? undefined,
        }
      })
      : [{ ...defaultConfigurations }],
})

const UpdateMenuConfigurationPage = () => {
  const { menuId } = useParams<{ menuId: string }>()

  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)

  const { data: detailData, isLoading: isLoadingDetail } = useDetailMenuConfiguration(
    menuId ?? '',
    { enabled: Boolean(menuId) },
  )
  const { mutate: updateMenuConfiguration, isPending: isUpdating } = useUpdateMenuConfiguration()

  const isDisabled = isUpdating || isLoadingDetail

  const form = useForm<TUpdateMenuConfigurationSchema>({
    mode: 'onSubmit',
    resolver: zodResolver(updateMenuConfigurationSchema),
    defaultValues,
  })

  const { fields: configurationList, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'configurations',
    keyName: 'fieldKey',
  })

  const formIsActive = form.watch('isActive')
  const formConfiguration = form.watch('configurations')

  const selectedMenuMetaIds = useMemo(() => {
    const ids: string[] = []
    for (const item of formConfiguration) {
      if (item?.menuMetaId?.id) {
        ids.push(item?.menuMetaId?.id)
      }
    }

    return ids
  }, [formConfiguration])

  useEffect(() => {
    if (detailData) {
      form.reset(mapDetailToForm(detailData))
    }
  }, [detailData, form])

  const handleFieldErrors = (error: unknown) => {
    const axiosError = error as AxiosError<ApiErrorResponse>
    const fieldErrors = axiosError?.response?.data?.field?.array
    if (fieldErrors?.length) {
      for (const item of fieldErrors) {
        const field = item.field as FieldPath<TUpdateMenuConfigurationSchema>
        form.setError(field, { type: 'custom', message: item.message })
      }
    }
  }

  const onReset = () => {
    if (detailData) {
      form.reset(mapDetailToForm(detailData))
    } else {
      form.reset(defaultValues)
    }
  }

  const onSubmit = () => setShowConfirmSubmit(true)

  const onConfirmSubmit = () => {
    if (!menuId) return

    const data = form.getValues()
    const payload: TUpdateMenuConfigurationPayload = {
      isActive: data.isActive,
      configurations: data.configurations.map((item, index) => {
        return {
          id: item.id,
          menuMetaId: item.menuMetaId?.id ?? '',
          sequence: index + 1,
          inputType: Number(item.inputType),
          minSelect: Number(item.minSelect),
          maxSelect: Number(item.maxSelect),
          description: item.description ?? null,
        }
      }),
    }

    updateMenuConfiguration(
      { id: menuId, body: payload },
      {
        onError: handleFieldErrors,
        onSettled: () => setShowConfirmSubmit(false),
      },
    )
  }

  const hasDiscount =
    detailData != null && detailData.basePrice !== detailData.realPrice

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title="Edit Menu Configuration"
        subtitle="Menu configuration management"
        data={[
          { title: 'Menu Configuration', path: '/master/menu-management/menu-configuration' },
          { title: 'Edit' },
        ]}
      />

      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full flex-col gap-4 md:gap-5">
          <Card>
            <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
              <div className="h-44 w-full shrink-0 overflow-hidden rounded-lg border border-theme-border sm:h-28 sm:w-36">
                <ImageRender fileId={detailData?.fileId} />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-theme-text md:text-xl">
                      {detailData?.name ?? '-'}
                    </h2>
                    {detailData?.menuCategory?.name && (
                      <Badge>{detailData.menuCategory.name}</Badge>
                    )}
                    {hasDiscount && (
                      <Badge variant="danger">
                        Discount {calculatePercent(detailData.basePrice, detailData.realPrice)}%
                      </Badge>
                    )}
                  </div>

                  <div className="shrink-0">
                    <FormToggle
                      name="isActive"
                      disabled={isDisabled}
                      label={`Status ${formIsActive ? '(Active)' : '(Inactive)'}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-theme-border pt-3 sm:grid-cols-[auto_auto_1fr] sm:gap-8">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium uppercase tracking-wide text-theme-text-muted">
                      Base Price
                    </span>
                    <span className="text-sm font-medium text-theme-text-secondary line-through">
                      Rp{formatNumber(detailData?.basePrice ?? 0)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium uppercase tracking-wide text-theme-text-muted">
                      Real Price
                    </span>
                    <span className="text-sm font-bold text-theme-accent md:text-base">
                      Rp{formatNumber(detailData?.realPrice ?? 0)}
                    </span>
                  </div>

                  <div className="col-span-2 flex flex-col gap-0.5 sm:col-span-1">
                    <span className="text-xs font-medium uppercase tracking-wide text-theme-text-muted">
                      Description
                    </span>
                    <span className="text-sm text-theme-text-secondary">
                      {detailData?.description || '-'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex w-full flex-col gap-5">
              <div className="flex flex-col gap-3 border-b border-theme-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-0.5">
                  <span className="text-base font-bold text-theme-text">
                    Configurations
                  </span>
                  <span className="flex flex-wrap items-center gap-1 text-xs text-theme-text-muted">
                    Drag icon <MdOutlineDragIndicator size={12} /> untuk mengubah urutan tampilan meta option ({configurationList.length} item)
                  </span>
                </div>

                <Button
                  type="button"
                  label="Add New Menu Meta"
                  disabled={isDisabled}
                  onClick={() => append({ ...defaultConfigurations })}
                />
              </div>

              <SortableList
                items={configurationList.map((item) => item.fieldKey)}
                onMove={move}
              >
                <div className="flex w-full flex-col gap-4">
                  {configurationList.map((item, index) => {
                    const formConfigMenuMetaId = form.watch(`configurations.${index}.menuMetaId`)
                    const formConfigInputType = form.watch(`configurations.${index}.inputType`)
                    const formConfigMinSelect = form.watch(`configurations.${index}.minSelect`)
                    const formConfigMaxSelect = form.watch(`configurations.${index}.maxSelect`)
                    const options = formConfigMenuMetaId?.menuMetaOptions ?? []

                    const isSingleInput =
                      formConfigInputType === '1' || Number(formConfigInputType) === 1
                    const isMultipleInput =
                      formConfigInputType === '2' || Number(formConfigInputType) === 2

                    const maxOptionsLimit =
                      isMultipleInput && options.length > 0 ? options.length : 10
                    const maxSelectValue = Math.max(
                      1,
                      Math.min(Number(formConfigMaxSelect) || 1, maxOptionsLimit),
                    )
                    const minSelectValue = Number(formConfigMinSelect) || 0

                    return (
                      <SortableItem
                        key={item.fieldKey}
                        id={item.fieldKey}
                        disabled={isDisabled}
                      >
                        {({ attributes, listeners }) => (
                          <div className="w-full overflow-hidden rounded-lg border border-theme-border bg-theme-surface transition-colors duration-300">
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
                                  Meta #{index + 1}
                                </span>
                              </div>

                              {index > 0 && (
                                <button
                                  type="button"
                                  disabled={isDisabled}
                                  onClick={() => remove(index)}
                                  title="Remove menu meta"
                                  className="cursor-pointer rounded-md p-1.5 text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <FaRegTrashAlt size={14} />
                                </button>
                              )}
                            </div>

                            <div className="flex w-full flex-col gap-4 p-3 md:gap-5 md:p-5">
                              <div className="flex w-full flex-col gap-2.5">
                                <FormSelectMenuMeta
                                  name={`configurations.${index}.menuMetaId`}
                                  label="Menu Meta"
                                  required
                                  disabled={isDisabled}
                                  withoutIds={selectedMenuMetaIds}
                                  onChange={(_, selectedMeta) => {
                                    if (!isMultipleInput) return
                                    const nextTotal = selectedMeta?.menuMetaOptions?.length ?? 0
                                    if (nextTotal <= 0) return

                                    if (maxSelectValue > nextTotal) {
                                      form.setValue(
                                        `configurations.${index}.maxSelect`,
                                        String(nextTotal),
                                        { shouldValidate: true },
                                      )
                                    }
                                    if (minSelectValue > nextTotal) {
                                      form.setValue(
                                        `configurations.${index}.minSelect`,
                                        String(nextTotal),
                                        { shouldValidate: true },
                                      )
                                    }
                                  }}
                                />

                                {options.length > 0 && (
                                  <div className="flex w-full flex-col gap-2 rounded-lg border border-theme-border bg-theme-hover/40 p-3">
                                    <span className="text-xs font-medium text-theme-text-muted">
                                      Options Preview ({options.length})
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {options.map((itemOption, optionIndex) => {
                                        const additionalPrice = itemOption?.additionalPrice
                                          ? ` (+Rp${formatNumber(itemOption.additionalPrice)})`
                                          : ''
                                        return (
                                          <Badge
                                            key={itemOption?.id ?? `${item.fieldKey}-opt-${optionIndex}`}
                                            variant={itemOption?.isActive ? 'default' : 'danger'}
                                          >
                                            {itemOption?.sequence}. {itemOption?.name}
                                            {additionalPrice}
                                          </Badge>
                                        )
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="grid w-full grid-cols-1 items-start gap-4 md:grid-cols-3 md:gap-5">
                                <div className="flex w-full flex-col gap-2">
                                  <span className="text-sm font-medium text-theme-text">
                                    Jenis Pilihan <span className="text-danger">*</span>
                                  </span>
                                  <div className="flex flex-row flex-wrap gap-4 pt-1">
                                    <FormCheckbox
                                      circle
                                      id={`configurations-${index}-inputType-1`}
                                      label="Single"
                                      disabled={isDisabled || !formConfigMenuMetaId?.id}
                                      checked={isSingleInput}
                                      onChange={() => {
                                        if (isSingleInput) return
                                        form.setValue(`configurations.${index}.inputType`, '1', {
                                          shouldValidate: true,
                                        })
                                        form.setValue(`configurations.${index}.minSelect`, '1', {
                                          shouldValidate: true,
                                        })
                                        form.setValue(`configurations.${index}.maxSelect`, '1', {
                                          shouldValidate: true,
                                        })
                                      }}
                                    />
                                    <FormCheckbox
                                      circle
                                      id={`configurations-${index}-inputType-2`}
                                      label="Multiple"
                                      disabled={isDisabled || !formConfigMenuMetaId?.id}
                                      checked={isMultipleInput}
                                      onChange={() => {
                                        if (isMultipleInput) return
                                        form.setValue(`configurations.${index}.inputType`, '2', {
                                          shouldValidate: true,
                                        })
                                        if (options.length > 0 && maxSelectValue > options.length) {
                                          form.setValue(
                                            `configurations.${index}.maxSelect`,
                                            String(options.length),
                                            { shouldValidate: true },
                                          )
                                        }
                                        if (minSelectValue > maxSelectValue) {
                                          form.setValue(
                                            `configurations.${index}.minSelect`,
                                            String(maxSelectValue),
                                            { shouldValidate: true },
                                          )
                                        }
                                      }}
                                    />
                                  </div>
                                  {form.formState.errors.configurations?.[index]?.inputType?.message && (
                                    <p className="text-sm text-danger">
                                      {form.formState.errors.configurations[index]?.inputType?.message}
                                    </p>
                                  )}
                                </div>

                                <div className="w-full">
                                  <FormSlider
                                    name={`configurations.${index}.minSelect`}
                                    required
                                    label="Minimum Select"
                                    disabled={isDisabled || !formConfigMenuMetaId?.id}
                                    min={0}
                                    max={isSingleInput ? 1 : maxSelectValue}
                                    step={1}
                                    onChange={(val) => {
                                      const clamped = Math.min(val, maxSelectValue)
                                      form.setValue(
                                        `configurations.${index}.minSelect`,
                                        String(clamped),
                                        { shouldValidate: true },
                                      )
                                    }}
                                  />
                                </div>

                                <div className="w-full">
                                  <FormSlider
                                    name={`configurations.${index}.maxSelect`}
                                    required
                                    label="Maximum Select"
                                    disabled={isDisabled || !formConfigMenuMetaId?.id}
                                    min={minSelectValue}
                                    max={isSingleInput ? 1 : maxOptionsLimit}
                                    step={1}
                                    onChange={(val) => {
                                      const clampedMax = Math.min(val, maxOptionsLimit)
                                      form.setValue(
                                        `configurations.${index}.maxSelect`,
                                        String(clampedMax),
                                        { shouldValidate: true },
                                      )
                                      if (minSelectValue > clampedMax) {
                                        form.setValue(
                                          `configurations.${index}.minSelect`,
                                          String(clampedMax),
                                          { shouldValidate: true },
                                        )
                                      }
                                    }}
                                  />
                                </div>
                              </div>

                              <FormTextarea
                                name={`configurations.${index}.description`}
                                label="Description"
                                placeholder="Describe about the menu meta"
                                disabled={isDisabled}
                              />
                            </div>
                          </div>
                        )}
                      </SortableItem>
                    )
                  })}
                </div>
              </SortableList>

              <div className="flex w-full flex-row items-center justify-end gap-3 border-t border-theme-border pt-4">
                <Button
                  type="button"
                  variant="reset"
                  label="Reset"
                  disabled={isDisabled}
                  onClick={onReset}
                />
                <Button
                  type="submit"
                  label="Save Configuration"
                  isLoading={isUpdating}
                  disabled={isDisabled}
                />
              </div>
            </div>
          </Card>
        </form>
      </FormProvider>

      <Confirmation
        open={showConfirmSubmit}
        type="question"
        title="Update Menu Configuration"
        message="Update the data now?"
        isLoading={isUpdating}
        onClose={() => setShowConfirmSubmit(false)}
        onConfirm={onConfirmSubmit}
      />
    </div>
  )
}

export default UpdateMenuConfigurationPage

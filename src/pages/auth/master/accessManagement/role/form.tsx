import { useMemo, useState, useEffect } from 'react'
import { useForm, FormProvider, type FieldPath } from 'react-hook-form'
import { useParams } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'

import { slugify } from '~/lib/transformer'

import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Button from '~/components/button'
import Confirmation from '~/components/confirmation'

import FormInput from '~/components/formInput'
import FormToggle from '~/components/formToggle'

import {
  createRoleSchema,
  type TCreateRoleSchema
} from '~/validators/role'

import {
  useCreateRole,
  useDetailRole,
  useUpdateRole,
} from '~/features/role/hook'

const defaultValues = {
  name: '',
  code: '',
  isActive: true
}

const FormRolePage = () => {
  const { id } = useParams<{ id: string }>()
  const isEdit = useMemo(() => {
    return id ? true : false
  }, [id])

  const [showConfirmSubmit, setShowConfirmSubmit] = useState<boolean>(false)

  const { data: detailData, isLoading: isFetching } = useDetailRole(id!, { enabled: !!id })
  const { mutate: createRole, isPending: isCreating } = useCreateRole()
  const { mutate: updateRole, isPending: isUpdating } = useUpdateRole()

  const isLoading = useMemo(() => isFetching || isCreating || isUpdating, [isFetching, isCreating, isUpdating])

  const form = useForm<TCreateRoleSchema>({
    mode: 'onChange',
    resolver: zodResolver(createRoleSchema),
    defaultValues: defaultValues
  })

  const formName = form.watch('name')
  const formStatus = form.watch('isActive')

  const mapDetailToForm = (detail: NonNullable<typeof detailData>): TCreateRoleSchema => ({
    name: detail.name ?? '',
    code: detail.code ?? '',
    isActive: Boolean(detail.isActive),
  })

  const handleFieldErrors = (error: any) => {
    const fieldErrors = error?.response?.data?.field?.array
    if (fieldErrors?.length) {
      for (const item of fieldErrors) {
        const field = item.field as FieldPath<TCreateRoleSchema>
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

    if (isEdit && id) {
      updateRole(
        { id: id!, body: data },
        {
          onError: handleFieldErrors,
          onSettled: () => setShowConfirmSubmit(false),
        }
      )
    } else {
      createRole(data, {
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
      const isDirty = form.getFieldState('code').isDirty
      const slug = formName ? slugify(formName, { type: 'alphabetonly' }) : ''

      form.setValue('code', slug, {
        shouldValidate: isDirty || Boolean(formName),
      })
    }
  }, [formName, form, isEdit])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={isEdit ? 'Update Role' : 'Add Role'}
        subtitle="Role management"
        data={[
          { title: 'Role', path: '/master/access-management/role' },
          { title: isEdit ? `Update` : 'Add' },
        ]}
      />

      <Card>
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full flex flex-col gap-3 md:gap-5">
            <div className="w-full">
              <FormInput name="name" label="Name" required disabled={isLoading} placeholder="Sample: Security, Driver" />
            </div>

            <div className="w-full">
              <FormInput name="code" label="Code" required disabled placeholder="Automatic from name" />
            </div>

            <FormToggle name="isActive" label={`Status (${formStatus ? 'Active' : 'Inactive'})`} disabled={isLoading} />

            <div className="w-full flex flex-row gap-3 md:gap-5 justify-end">
              <Button
                type="reset"
                variant="reset"
                label={"Reset"}
                isLoading={isLoading}
                disabled={isLoading}
                onClick={onReset}
              />

              <Button
                type="submit"
                label={isEdit ? "Update" : "Save"}
                isLoading={isLoading}
                disabled={isLoading}
              />
            </div>
          </form>
        </FormProvider>
      </Card>

      <Confirmation
        open={showConfirmSubmit}
        type="question"
        title={isEdit ? 'Update Role' : 'Save Role'}
        message={isEdit ? 'Update the data now?' : 'Save the data now?'}
        isLoading={isLoading}
        onClose={() => setShowConfirmSubmit(false)}
        onConfirm={onConfirmSubmit}
      />

    </div>
  )
}

export default FormRolePage
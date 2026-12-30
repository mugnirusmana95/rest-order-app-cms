import { useMemo, useEffect, useState } from 'react'
import { useForm, FormProvider, useWatch } from 'react-hook-form'
import { useSearchParams, useNavigate } from 'react-router'
import { LuLoaderCircle } from 'react-icons/lu'

import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import Button from '~/components/button'
import Confirmation from '~/components/confirmation'

import FormSelectRole from '~/components/formSelectRole'
import FormCheckbox from '~/components/formCheckbox'

import { usePermissionStore } from '~/stores/permission'
import { useFeatureStore } from '~/stores/feature'

import { useGetListPermission } from '~/features/permission/hook'
import { useGetListFeature } from '~/features/feature/hook'
import { useDetailRole } from '~/features/role/hook'
import { type TRole } from '~/features/role/types'

import { useDetailRolePermission, useUpdateRolePermission } from '~/features/rolePermission/hook'

const SKELETON_COLS = Array.from({ length: 5 })
const SKELETON_ROWS = Array.from({ length: 6 })

type TFormAccess = {
  featureActionId: string
  featureId: string
  isActive: boolean
}

type TForm = {
  role?: TRole
  access: TFormAccess[]
}

const UpdateRolePermissionPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const roleId = searchParams.get('roleId') as string

  const [showUpdate, setShowUpdate] = useState<boolean>(false)

  const permissionState = usePermissionStore((s) => s.permission)
  const featureState = useFeatureStore((s) => s.feature)

  const { data: roleData, isLoading: roleLoading } = useDetailRole(roleId, {
    enabled: !!roleId,
  })
  const { data: rolePermissionData, refetch: rolePermissionRefetch, isLoading: rolePermissionLoading } = useDetailRolePermission(String(roleData?.id), {
    enabled: !!roleData?.id
  })

  const { isLoading: permissionLoading } = useGetListPermission({
    ...permissionState.filter,
    limit: 100,
    orderBy: 'createdAt,ASC'
  })
  const { isLoading: featureLoading } = useGetListFeature({
    ...featureState.filter,
    limit: 100,
    orderBy: 'name,ASC'
  })

  const { mutate: updateRolePermission, isPending: isUpdating } = useUpdateRolePermission()

  const isLoading = useMemo(() => {
    return permissionLoading || featureLoading || roleLoading || rolePermissionLoading || isUpdating
  }, [permissionLoading, featureLoading, roleLoading, rolePermissionLoading, isUpdating])

  const hasData = useMemo(() => {
    const totalPermission = permissionState?.data?.length
    const totalFeature = featureState?.data?.length
    return totalPermission > 0 && totalFeature > 0
  }, [permissionState, featureState])

  const form = useForm<TForm>({
    defaultValues: {
      role: undefined,
      access: [],
    },
  })

  const formRole = form.watch('role')

  const accessList = useWatch({
    control: form.control,
    name: 'access',
    defaultValue: [],
  })

  const accessMap = useMemo(() => {
    const map = new Map<string, boolean>()
    accessList.forEach((item) => {
      map.set(`${item.featureId}:${item.featureActionId}`, item.isActive)
    })
    return map
  }, [accessList])

  const isChecked = (featureId: string, permissionId: string) => {
    return Boolean(accessMap.get(`${featureId}:${permissionId}`))
  }

  const toggleCell = (
    featureId: string,
    permissionId: string,
    checked: boolean
  ) => {
    const current = form.getValues('access') ?? []
    const index = current.findIndex(
      (item) =>
        item.featureId === featureId && item.featureActionId === permissionId
    )

    const updated = [...current]
    if (index >= 0) {
      updated[index] = {
        ...updated[index],
        isActive: checked,
      }
    } else {
      updated.push({
        featureId,
        featureActionId: permissionId,
        isActive: checked,
      })
    }

    form.setValue('access', updated, { shouldDirty: true })
  }

  const isAllColumnChecked = (permissionId: string) => {
    const activeFeatures = featureState.data.filter((f) => f.isActive)
    if (activeFeatures.length === 0) return false
    return activeFeatures.every((feature) => isChecked(feature.id, permissionId))
  }

  const toggleColumn = (permissionId: string, checked: boolean) => {
    const current = form.getValues('access') ?? []
    const nextMap = new Map<string, TFormAccess>()

    current.forEach((item) => {
      nextMap.set(`${item.featureId}:${item.featureActionId}`, item)
    })

    featureState.data
      .filter((feature) => feature.isActive)
      .forEach((feature) => {
        const key = `${feature.id}:${permissionId}`
        nextMap.set(key, {
          featureId: feature.id,
          featureActionId: permissionId,
          isActive: checked,
        })
      })

    form.setValue('access', Array.from(nextMap.values()), {
      shouldDirty: true,
    })
  }

  const isAllRowChecked = (featureId: string) => {
    const activePermissions = permissionState.data.filter((p) => p.isActive)
    if (activePermissions.length === 0) return false
    return activePermissions.every((permission) =>
      isChecked(featureId, permission.id)
    )
  }

  const toggleRow = (featureId: string, checked: boolean) => {
    const current = form.getValues('access') ?? []
    const nextMap = new Map<string, TFormAccess>()

    current.forEach((item) => {
      nextMap.set(`${item.featureId}:${item.featureActionId}`, item)
    })

    permissionState.data
      .filter((permission) => permission.isActive)
      .forEach((permission) => {
        const key = `${featureId}:${permission.id}`
        nextMap.set(key, {
          featureId,
          featureActionId: permission.id,
          isActive: checked,
        })
      })

    form.setValue('access', Array.from(nextMap.values()), {
      shouldDirty: true,
    })
  }

  const isAllChecked = useMemo(() => {
    const activeFeatures = featureState.data.filter((f) => f.isActive)
    const activePermissions = permissionState.data.filter((p) => p.isActive)

    if (activeFeatures.length === 0 || activePermissions.length === 0) {
      return false
    }

    return activeFeatures.every((feature) =>
      activePermissions.every((permission) =>
        isChecked(feature.id, permission.id)
      )
    )
  }, [featureState.data, permissionState.data, accessMap])

  const toggleAll = (checked: boolean) => {
    const current = form.getValues('access') ?? []
    const nextMap = new Map<string, TFormAccess>()

    current.forEach((item) => {
      nextMap.set(`${item.featureId}:${item.featureActionId}`, item)
    })

    featureState.data
      .filter((feature) => feature.isActive)
      .forEach((feature) => {
        permissionState.data
          .filter((permission) => permission.isActive)
          .forEach((permission) => {
            const key = `${feature.id}:${permission.id}`
            nextMap.set(key, {
              featureId: feature.id,
              featureActionId: permission.id,
              isActive: checked,
            })
          })
      })

    form.setValue('access', Array.from(nextMap.values()), {
      shouldDirty: true,
    })
  }

  const onSubmit = () => {
    setShowUpdate(true)
  }

  const onUpdate = () => {
    const data = form.getValues()
    const payload = {
      access: data.access
    }
    updateRolePermission({
      roleId: String(roleData!.id),
      body: payload
    }, {
      onSettled: () => setShowUpdate(false),
    })
  }

  useEffect(() => {
    if (roleData && roleData?.id) {
      form.setValue('role', roleData)
    }
  }, [roleData, form])

  useEffect(() => {
    if (!rolePermissionData?.length) {
      form.setValue('access', [])
      return
    }

    const mappedAccess: TFormAccess[] = rolePermissionData.flatMap((feature) =>
      (feature.actions ?? []).map((act) => ({
        featureId: feature.featureId,
        featureActionId: act.featureActionId,
        isActive: Boolean(act.isActive),
      }))
    )

    form.setValue('access', mappedAccess)
  }, [rolePermissionData, form, formRole])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={'Edit Role Permission'}
        subtitle="Role permission management"
        data={[
          {
            title: 'Role Permission',
            path: '/master/access-management/role-permission',
          },
          { title: 'Edit' },
        ]}
      />

      <FormProvider {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full flex flex-col gap-3 md:gap-5"
        >
          <Card>
            <div className="w-full">
              <FormSelectRole
                control={form.control}
                label={'Role'}
                required
                name={'role'}
                onChange={(value) => {
                  if (value) {
                    navigate(
                      `/master/access-management/role-permission/update?roleId=${value.id}`,
                      { replace: true }
                    )
                  }
                }}
              />
            </div>
          </Card>

          <Card>
            <div className="w-full max-w-full flex overflow-y-auto no-scrollbar relative">
              {!hasData && isLoading ? (
                <table className="w-full animate-pulse">
                  <thead>
                    <tr>
                      <th className="p-2 bg-theme-main-invert dark:bg-theme-secondary border border-theme-border">
                        <div className="h-4 w-32 rounded bg-theme-border" />
                      </th>
                      {SKELETON_COLS.map((_, index) => (
                        <th
                          key={`skeleton-header-${index}`}
                          className="p-2 bg-theme-main-invert dark:bg-theme-secondary border border-theme-border"
                        >
                          <div className="w-full flex flex-row gap-3 items-center justify-center">
                            <div className="h-4 w-24 rounded bg-theme-border" />
                            <div className="h-4 w-4 shrink-0 rounded bg-theme-border" />
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SKELETON_ROWS.map((_, rowIndex) => (
                      <tr key={`skeleton-row-${rowIndex}`}>
                        <td className="p-2 border border-theme-border">
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 shrink-0 rounded bg-theme-border" />
                            <div className="h-4 w-36 rounded bg-theme-border" />
                          </div>
                        </td>
                        {SKELETON_COLS.map((__, colIndex) => (
                          <td
                            key={`skeleton-cell-${rowIndex}-${colIndex}`}
                            className="p-2 border border-theme-border"
                          >
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 shrink-0 rounded bg-theme-border" />
                              <div className="h-4 w-20 rounded bg-theme-border" />
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="p-2 bg-theme-main-invert dark:bg-theme-secondary border border-theme-border">
                        <FormCheckbox
                          label={'SELECT ALL'}
                          labelInvert
                          disabled={
                            !featureState.data.some((f) => f.isActive) ||
                            !permissionState.data.some((p) => p.isActive) ||
                            roleData?.code === 'su' ||
                            roleData?.code === "user"
                          }
                          checked={isAllChecked}
                          onChange={(value) => toggleAll(value)}
                        />
                      </th>
                      {permissionState.data?.length > 0 &&
                        permissionState.data.map((permission, index) => (
                          <th
                            key={`header-role-permission-${permission.id ?? index}`}
                            className="p-2 bg-theme-main-invert dark:bg-theme-secondary border border-theme-border"
                          >
                            <FormCheckbox
                              label={
                                <div className="w-full flex flex-wrap gap-1">
                                  <span>{permission.name}</span>
                                  <span className="font-extralight">
                                    ({permission.code})
                                  </span>
                                </div>
                              }
                              labelInvert
                              disabled={!permission?.isActive || roleData?.code === 'su' || roleData?.code === "user"}
                              checked={isAllColumnChecked(permission.id)}
                              onChange={(value) =>
                                toggleColumn(permission.id, value)
                              }
                            />
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody>
                    {featureState.data.map((feature, featureIndex) => (
                      <tr
                        key={`body-role-permission-${feature.id ?? featureIndex}`}
                      >
                        <td className="p-2 bg-theme-main-invert dark:bg-theme-secondary border border-theme-border">
                          <FormCheckbox
                            label={
                              <div className="w-full flex flex-wrap gap-1">
                                <span>{feature.name}</span>
                                <span className="font-extralight">
                                  ({feature.code})
                                </span>
                              </div>
                            }
                            disabled={!feature?.isActive || roleData?.code === 'su' || roleData?.code === "user"}
                            checked={isAllRowChecked(feature.id)}
                            onChange={(value) => toggleRow(feature.id, value)}
                          />
                        </td>

                        {permissionState.data?.map(
                          (permission, permissionIndex) => {
                            const isDisabled =
                              !feature?.isActive || !permission?.isActive || roleData?.code === 'su' || roleData?.code === "user"

                            return (
                              <td
                                key={`cell-${feature.id ?? featureIndex}-${permission.id ?? permissionIndex}`}
                                className="p-2 border border-theme-border"
                              >
                                <FormCheckbox
                                  disabled={isDisabled}
                                  checked={isChecked(feature.id, permission.id)}
                                  onChange={(value) =>
                                    toggleCell(
                                      feature.id,
                                      permission.id,
                                      value
                                    )
                                  }
                                  label={
                                    <div className="whitespace-nowrap">
                                      {feature.code}-{permission.code}
                                    </div>
                                  }
                                />
                              </td>
                            )
                          }
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {hasData && isLoading && (
                <div className="w-full h-full flex flex-row items-center justify-center backdrop-blur absolute top-0 left-0 gap-1">
                  <LuLoaderCircle className="animate-spin" /> Loading...
                </div>
              )}
            </div>
          </Card>

          <Card>
            <div className="w-full flex flex-row gap-3 md:gap-5 justify-end">
              <Button
                isLoading={isLoading}
                disabled={isLoading || roleData?.code === "su" || roleData?.code === "user" || !roleData?.id}
                type="reset"
                variant="reset"
                label="Reset"
                onClick={() => {
                  const roleData = form.getValues('role')
                  form.reset({
                    role: roleData,
                    access: []
                  })
                  rolePermissionRefetch()
                }}
              />

              <Button
                isLoading={isLoading}
                disabled={isLoading || roleData?.code === "su" || roleData?.code === "user"}
                type="submit"
                label="Save"
              />
            </div>
          </Card>
        </form>
      </FormProvider>

      <Confirmation
        open={showUpdate}
        type="question"
        title="Update Role Permission"
        message={(
          <div className="w-full flex flex-col">
            <span>Update the Data now?</span>
            <span className="text-xs">All users with the <b>{formRole?.name}</b> role will be forced to log out in order to apply changes to their roles and permissions.</span>
          </div>
        )}
        isLoading={isLoading}
        onClose={() => setShowUpdate(false)}
        onConfirm={() => onUpdate()}
      />
    </div>
  )
}

export default UpdateRolePermissionPage
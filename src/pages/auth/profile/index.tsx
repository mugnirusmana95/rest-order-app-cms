import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa"

import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'

import FormInput from '~/components/formInput'
import FormCheckbox from '~/components/formCheckbox'
import FormToggle from '~/components/formToggle'
import FormTextarea from '~/components/formTextArea'
import FormSelect from '~/components/formSelect'
import Button from '~/components/button'
import Table, { type TSortInput } from '~/components/table'
import ActionButton from '~/components/table/actionButton'
import { useTranslation } from '~/hooks/useTranslation'

import { zodResolver } from '@hookform/resolvers/zod'
import { formSchema, type TFormSchema } from '~/validators/profile'

type TUser = { id: number; name: string; profile: { email: string } }

const ProfilePage = () => {
  const [checkedList, setCheckedList] = useState<string[]>([])
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [sortData, setSortData] = useState<TSortInput[]>([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalData: 1000,
    totalWithoutFilter: 1001,
    totalPage: 100,
    hasPrevPage: false,
    hasNextPage: true
  })
  const { t } = useTranslation()

  const methods = useForm<TFormSchema>({
    mode: 'onChange',
    resolver: zodResolver(formSchema),
    defaultValues: {
      input: "",
      inputInactive: "",
      checkbox: true,
      checkboxInactive: true,
      toggle: false,
      toggleInactive: true,
      textarea: "",
      textareaInactive: "",
      select: undefined,
      selectInactive: 1,
    },
  })

  const onSubmit = (data: TFormSchema) => {
    console.log('data ', data)
  }

  const onReset = () => {
    methods.reset()
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={t("title", { target: "profile" })}
        subtitle={t("subtitle", { target: "profile" })}
        data={[
          { title: t("title", { target: "profile" }) }
        ]}
      />

      <Card>
        <div className="w-full flex flex-col gap-5">

          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              onReset={onReset}
              className="w-full flex flex-col gap-5"
            >
              <FormInput label="Password" name="password" type={showPassword ? 'text' : 'password'} placeholder="Password" required iconRight={showPassword ? <FaRegEye /> : <FaRegEyeSlash />} onClickIconRight={() => setShowPassword(!showPassword)} />

              <FormInput label="Input" name="input" placeholder="Input" required />

              <FormInput label="Input Inactive" name="inputInactive" disabled placeholder="Input Inactive" />

              <FormCheckbox label="Checkbox" name="checkbox" required />

              <FormCheckbox label="Checkbox Inactive" name="checkboxInactive" disabled />

              <FormToggle label="Toggle" name="toggle" required />

              <FormToggle label="Toggle Inactive" name="toggleInactive" disabled />

              <FormTextarea label="Textarea" name="textarea" placeholder="Textarea" required />

              <FormTextarea label="Textarea Inactive" name="textareaInactive" disabled placeholder="Textarea Inactive" />

              <FormSelect
                label="Select"
                name="select"
                required
                value={1}
                options={[
                  { value: 1, label: 'Selected' },
                  { value: 2, label: 'Option Unselected' },
                  { value: 3, label: 'Option Unselected' },
                  { value: 4, disabled: true, label: 'Option Inactive' },
                ]}
                searchable
                placeholder="Select"
              />

              <FormSelect
                label="Select Inactive"
                name="selectInactive"
                options={[]}
                searchable
                disabled
                placeholder="Select Inactive"
              />

              <div className="w-full flex flex-row gap-5 justify-end">
                <Button label="Reset" type="reset" variant="reset" />
                <Button label="Submit" type="submit" variant="theme" />
              </div>
            </form>
          </FormProvider>
        </div>
      </Card>

      <Card>
        <Table<TUser>
          withIncrement
          withCheckbox
          checkedData={{
            uniqueKey: 'id',
            list: checkedList
          }}
          data={[
            { id: 1, name: 'Ade Mugni Rusmana', profile: { email: 'mugnirusmana95@gmail.com' } }
          ]}
          columns={[
            {
              id: 'id',
              header: 'User ID',
              sortable: true,
              value: 'id',
            },
            {
              id: 'name',
              header: 'Nama',
              sortable: true,
              value: 'name',
            },
            {
              id: 'email',
              header: 'Email',
              sortable: true,
              value: 'profile.email',
              customRender: (val) => <a href={`mailto:${val}`}>{val.name}</a>,
            }
          ]}
          actionColumn={(item) => {
            return (
              <div className='flex flex-row items-center gap-2'>
                <ActionButton onClick={() => console.log('item ', item)} type="view" tooltip="Lihat Detail" />
                <ActionButton onClick={() => console.log('item ', item)} type="edit" tooltip="Ubah" />
                <ActionButton onClick={() => console.log('item ', item)} type="delete" tooltip="Hapus" />
              </div>
            )
          }}
          pagination={pagination}
          defaultSort={sortData}
          onSortChange={(sort) => setSortData(sort)}
          onLimitChange={(limit) => setPagination((prev) => ({ ...prev, limit }))}
          onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
          onChecked={(rows, checked) => {
            const ids = rows.map((r) => String(r.id))
            setCheckedList((prev) =>
              checked
                ? Array.from(new Set([...prev, ...ids]))
                : prev.filter((id) => !ids.includes(id))
            )
          }}
        />
      </Card>
    </div>
  )
}

export default ProfilePage
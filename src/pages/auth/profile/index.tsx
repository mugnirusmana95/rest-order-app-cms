import { useState } from 'react'

import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import FormSelect from '~/components/formSelect'
import Table from '~/components/table'
import ActionButton from '~/components/table/actionButton'

type TUser = { id: number; name: string; profile: { email: string } }

const ProfilePage = () => {
  const [checkedList, setCheckedList] = useState<string[]>([])

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title="Profile"
        subtitle="Subtitle Profile"
        data={[
          { title: 'Profile' }
        ]}
      />

      <Card>
        <div className="w-full flex flex-col gap-5">

          <div className="w-full flex flex-col gap-5">
            <FormSelect
              label="Select Active"
              required
              value={1}
              options={[
                { value: 1, label: 'Selected' },
                { value: 2, label: 'Option Unselected' },
                { value: 3, label: 'Option Unselected' },
                { value: 4, disabled: true, label: 'Option Inactive' },
              ]}
              searchable
            />

            <FormSelect
              label="Select Inactive"
              options={[]}
              searchable
              disabled
            />
          </div>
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
              customRender: (val) => <a href={`mailto:${val}`}>{val}</a>,
            }
          ]}
          actionColumn={(item) => {
            return (
              <>
                <ActionButton onClick={() => console.log('item ', item)} type="view" />
                <ActionButton onClick={() => console.log('item ', item)} type="edit" />
                <ActionButton onClick={() => console.log('item ', item)} type="delete" />
              </>
            )
          }}
          pagination={{
            page: 1,
            limit: 10,
            totalData: 1000,
            totalPage: 100,
            hasPrevPage: false,
            hasNextPage: true
          }}
          defaultSort={
            [
              {
                column: 'name',
                value: 'asc'
              },
              {
                column: 'email',
                value: 'desc'
              }
            ]
          }
          onSortChange={(sort) => console.log(sort)}
          onLimitChange={(limit) => console.log(limit)}
          onPageChange={(page) => console.log(page)}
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
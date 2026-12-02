import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'

const DashboardPage = () => {

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title="Dashboard"
        subtitle="Subtitle Dashboard"
        data={
          [
            { title: 'Dashboard' }
          ]
        }
      />

      <Card>
        <div className="w-full flex flex-col">

        </div>
      </Card>
    </div>
  )
}

export default DashboardPage

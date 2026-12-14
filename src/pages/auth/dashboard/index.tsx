import Card from '~/components/card'
import Breadcrumb from '~/components/breadcrumb'
import { useTranslation } from '~/hooks/useTranslation'

const DashboardPage = () => {
  const { t } = useTranslation()

  return (
    <div className="flex w-full flex-col gap-5">
      <Breadcrumb
        title={t("title", { target: "dashboard" })}
        subtitle={t("subtitle", { target: "dashboard" })}
        data={
          [
            { title: t("title", { target: "dashboard" }) }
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

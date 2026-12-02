import { useNavigate } from 'react-router'

type TBreadcrum = {
  title: string
  path?: string
}

const Breadcrumb = ({
  title,
  subtitle,
  data
}: {
  title?: string
  subtitle?: string
  data?: TBreadcrum[]
}) => {
  const navigate = useNavigate()

  return (
    <div className="w-full flex flex-col-reverse md:flex-row gap-2 md:gap-4 items-start md:items-center justify-between">
      <div className="w-full md:w-auto flex flex-col md:gap-1">
        {title && (
          <span className="font-bold text-xl sm:text-2xl lg:text-3xl text-theme-text transition-colors duration-300">
            {title}
          </span>
        )}

        {subtitle && (
          <span className="italic text-xs sm:text-sm text-theme-text-secondary transition-colors duration-300">
            {subtitle}
          </span>
        )}
      </div>

      <div className="w-full md:w-fit flex flex-wrap items-center justify-start md:justify-end gap-1.5 sm:gap-2">
        {data?.map((item, index) => {
          const isLast = index === data.length - 1

          return (
            <div
              key={`breadcrumb-${index}`}
              className="w-fit flex flex-row items-center gap-1.5 sm:gap-2 text-xs sm:text-sm"
            >
              <div
                className={`
                  ${item.path && !isLast
                    ? 'cursor-pointer text-theme-text-secondary hover:text-theme-accent'
                    : 'text-theme-text-muted'
                  }
                  transition-colors duration-300
                `}
                onClick={() => {
                  if (item.path && !isLast) {
                    navigate(item.path)
                  }
                }}
              >
                {item.title}
              </div>

              {!isLast && (
                <span className="text-theme-text-muted transition-colors duration-300">/</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Breadcrumb
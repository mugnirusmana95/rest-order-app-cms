import { useEffect, useState } from 'react'
import { LuLoader, LuImageOff, LuRotateCw } from 'react-icons/lu'

import { useGetFileUrl } from '~/features/file/hook'

export type TImageRenderProps = {
  fileId?: string
  alt?: string
  className?: string
  disablePreview?: boolean
}

const ImageRender = ({
  fileId,
  alt = 'image-render',
  className = '',
  disablePreview = false,
}: TImageRenderProps) => {
  const hasFileId = Boolean(fileId?.trim())
  const { data: dataFile, isLoading, isFetching, isError, refetch } = useGetFileUrl(
    hasFileId ? fileId : undefined
  )
  const [isImgError, setIsImgError] = useState(false)
  const [isImgLoaded, setIsImgLoaded] = useState(false)
  const [hasRetried, setHasRetried] = useState(false)

  const fileUrl = dataFile?.url

  useEffect(() => {
    setIsImgError(false)
    setIsImgLoaded(false)
    setHasRetried(false)
  }, [fileId])

  if (!hasFileId) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center rounded bg-gray-100 text-gray-400 ${className}`}
      >
        <LuImageOff className="h-6 w-6" />
      </div>
    )
  }

  const handleClick = () => {
    if (!fileUrl || disablePreview) return
    window.open(fileUrl, '_blank', 'noopener,noreferrer')
  }

  const handleImageLoad = () => {
    setIsImgLoaded(true)
    setIsImgError(false)
    setHasRetried(false)
  }

  const handleImageError = () => {
    // Auto-refetch 1x jika URL gagal dimuat (kemungkinan expired)
    if (!hasRetried) {
      setHasRetried(true)
      setIsImgLoaded(false)
      refetch()
      return
    }

    setIsImgError(true)
  }

  const handleReload = () => {
    setIsImgError(false)
    setIsImgLoaded(false)
    setHasRetried(false)
    refetch()
  }

  if (isError || (!isLoading && !isFetching && !fileUrl) || isImgError) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center rounded bg-gray-100 text-gray-400 ${className}`}
      >
        <LuImageOff className="h-6 w-6" />

        <button
          type="button"
          onClick={handleReload}
          disabled={isFetching}
          title="Muat ulang gambar"
          className="absolute right-1 top-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/80 text-gray-600 shadow-sm transition hover:bg-white hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <LuRotateCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>
    )
  }

  const showLoader = isLoading || isFetching || (Boolean(fileUrl) && !isImgLoaded)

  return (
    <div className="relative h-full w-full overflow-hidden rounded">
      {fileUrl && (
        <img
          src={fileUrl}
          alt={alt}
          loading="lazy"
          onLoad={handleImageLoad}
          onError={handleImageError}
          onClick={handleClick}
          className={`h-full w-full object-cover transition-transform duration-300 ease-in-out ${disablePreview ? '' : 'cursor-pointer hover:scale-110'
            } ${className}`}
        />
      )}

      {showLoader && (
        <div className="absolute inset-0 flex items-center justify-center rounded bg-gray-100/50 backdrop-blur-sm">
          <LuLoader className="h-5 w-5 animate-spin text-gray-500" />
        </div>
      )}
    </div>
  )
}

export default ImageRender
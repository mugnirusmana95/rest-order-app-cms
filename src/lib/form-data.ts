export function toFormData<T extends Record<string, any>>(data: T): FormData {
  const formData = new FormData()

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return

    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value)
    } else if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null) {
          formData.append(key, item instanceof Blob ? item : String(item))
        }
      })
    } else {
      formData.append(key, String(value))
    }
  })

  return formData
}
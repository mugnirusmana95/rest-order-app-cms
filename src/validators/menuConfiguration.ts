import { z } from 'zod'

export const updateMenuConfigurationSchema = z.object({
  isActive: z.boolean(),
  configurations: z.array(
    z.object({
      id: z.string().nullable().optional(),
      menuMetaId: z.object({
        id: z.string(),
        name: z.string(),
        menuMetaOptions: z.array(
          z.object({
            id: z.string().nullable().optional(),
            name: z.string().nullable().optional(),
            additionalPrice: z.number().nullable().optional(),
            sequence: z.number().nullable().optional(),
            isActive: z.boolean().nullable().optional(),
          }).nullable().optional()
        ).nullable().optional()
      }).nullable().optional(),
      inputType: z.string(),
      minSelect: z.string().min(1, 'Minimum select is required'),
      maxSelect: z.string().min(1, 'Maximum select is required'),
      description: z.string().optional().nullable()
    })
  )
}).superRefine(async (data, ctx) => {
  const { configurations } = data

  for (const [index, item] of configurations.entries()) {
    const { inputType, minSelect, maxSelect, menuMetaId } = item
    const min = Number(minSelect)
    const max = Number(maxSelect)
    const totalOptions = menuMetaId?.menuMetaOptions?.length ?? 0

    if (min > max) {
      ctx.addIssue({
        code: 'custom',
        path: ['configurations', index, 'minSelect'],
        message: 'Min select must be lower than or equal to max select'
      })

      ctx.addIssue({
        code: 'custom',
        path: ['configurations', index, 'maxSelect'],
        message: 'Max select must be greater than or equal to min select'
      })
    }

    if (inputType === '1' || Number(inputType) === 1) {
      if (min > 1) {
        ctx.addIssue({
          code: 'custom',
          path: ['configurations', index, 'minSelect'],
          message: 'For single input, minimum select must be 1'
        })
      }

      if (max > 1) {
        ctx.addIssue({
          code: 'custom',
          path: ['configurations', index, 'maxSelect'],
          message: 'For single input, maximum select must be 1'
        })
      }
    }

    if ((inputType === '2' || Number(inputType) === 2) && totalOptions > 0 && max > totalOptions) {
      ctx.addIssue({
        code: 'custom',
        path: ['configurations', index, 'maxSelect'],
        message: `Max select cannot exceed total options (${totalOptions})`
      })
    }
  }
})

export type TUpdateMenuConfigurationSchema = z.infer<typeof updateMenuConfigurationSchema>
export type TUpdateMenuConfigurationPayload = Omit<TUpdateMenuConfigurationSchema, 'configurations'> & {
  configurations: Array<
    Omit<TUpdateMenuConfigurationSchema['configurations'][number], 'menuMetaId' | 'inputType' | 'minSelect' | 'maxSelect'> & {
      inputType: number
      sequence: number
      menuMetaId: string
      minSelect: number
      maxSelect: number
    }
  >
}
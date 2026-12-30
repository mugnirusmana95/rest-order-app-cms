import { z } from 'zod'

export const createFeatureSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  isActive: z.boolean()
})

export const updateFeatureSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  isActive: z.boolean()
})

export type TCreateFeatureSchema = z.infer<typeof createFeatureSchema>
export type TUpdateFeatureSchema = z.infer<typeof updateFeatureSchema>

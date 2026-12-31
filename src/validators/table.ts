import { z } from 'zod'

export const createTableSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  seat: z.number().optional().nullable(),
  isActive: z.boolean(),
  description: z.string().nullable().optional()
})

export const udpateTableSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  seat: z.string().optional().nullable(),
  isActive: z.boolean(),
  description: z.string().nullable().optional()
})

export type TCreateTableSchema = z.infer<typeof createTableSchema>
export type TUpdateTableSchema = z.infer<typeof udpateTableSchema>

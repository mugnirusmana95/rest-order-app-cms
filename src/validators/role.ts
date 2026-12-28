import { z } from 'zod'

const createRoleSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  isActive: z.boolean()
})

const udpateRoleSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  isActive: z.boolean()
})

export type TCreateRoleSchema = z.infer<typeof createRoleSchema>
export type TUpdateRoleSchema = z.infer<typeof udpateRoleSchema>

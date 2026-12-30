import { z } from 'zod'

export const createPermissionSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  isActive: z.boolean()
})

export const updatePermissionSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  name: z.string().min(1, 'Name is required'),
  isActive: z.boolean()
})

export type TCreatePermissionSchema = z.infer<typeof createPermissionSchema>
export type TUpdatePermissionSchema = z.infer<typeof updatePermissionSchema>

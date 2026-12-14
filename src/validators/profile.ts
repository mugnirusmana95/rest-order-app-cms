import { z } from 'zod'

export const formSchema = z.object({
  password: z.string().trim().min(1, "Password is required"),
  input: z.string().trim().min(1, "Input is required"),
  inputInactive: z.string().trim().optional(),
  checkbox: z.boolean().refine((v) => v === true, 'Checkbox must be checked'),
  checkboxInactive: z.boolean().optional(),
  toggle: z.boolean().refine((v) => v === true, 'Toggle must be checked'),
  toggleInactive: z.boolean().optional(),
  textarea: z.string().trim().min(1, "Textarea is required"),
  textareaInactive: z.string().trim().optional(),
  select: z
    .number()
    .nullish()
    .refine((v) => v != null && v >= 1, 'Select is required'),
  selectInactive: z.number().optional(),
})

export type TFormSchema = z.infer<typeof formSchema>

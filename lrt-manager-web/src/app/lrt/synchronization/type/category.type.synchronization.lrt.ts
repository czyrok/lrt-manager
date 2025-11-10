import { z } from 'zod'

export const categoryTypeSynchronizationLrtSchema = z.object({
	category: z.string(),
})

export type CategoryTypeSynchronizationLrt = z.infer<
	typeof categoryTypeSynchronizationLrtSchema
>

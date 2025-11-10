import { z } from 'zod'

export const categoryTypeSynchronizationLrtSchema = z.object({
	category: z.union([z.literal('git'), z.literal('sbc1')]),
})

export type CategoryTypeSynchronizationLrt = z.infer<
	typeof categoryTypeSynchronizationLrtSchema
>

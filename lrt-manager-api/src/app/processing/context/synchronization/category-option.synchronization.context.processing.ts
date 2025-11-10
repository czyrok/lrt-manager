import { z } from 'zod'

export const categoryOptionSynchronizationContextProcessingSchema = z.object({
	categoryOptionKey: z.string(),
	categoryOptionName: z.string(),
})

export type CategoryOptionSynchronizationContextProcessing = z.infer<
	typeof categoryOptionSynchronizationContextProcessingSchema
>

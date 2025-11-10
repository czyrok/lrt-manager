import { z } from 'zod'
import { categoryOptionSynchronizationContextProcessingSchema } from './category-option.synchronization.context.processing'

export const categoryOptionsSynchronizationContextProcessingSchema = z.object({
	categoryOptions: z.array(
		categoryOptionSynchronizationContextProcessingSchema
	),
})

export type CategoryOptionsSynchronizationContextProcessing = z.infer<
	typeof categoryOptionsSynchronizationContextProcessingSchema
>

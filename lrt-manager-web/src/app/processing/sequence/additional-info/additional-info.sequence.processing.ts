import { z } from 'zod'

export const additionalInfoSequenceProcessingSchema = z.object({
	additionalInfo: z
		.object({
			author: z.string(),
		})
		.passthrough(),
})

export type AdditionalInfoSequenceProcessing = z.infer<
	typeof additionalInfoSequenceProcessingSchema
>

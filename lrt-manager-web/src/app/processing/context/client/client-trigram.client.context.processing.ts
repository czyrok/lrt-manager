import { z } from 'zod'

export const clientTrigramClientContextProcessingSchema = z.object({
	clientTrigram: z.string().toUpperCase(),
})

export type ClientTrigramClientContextProcessing = z.infer<
	typeof clientTrigramClientContextProcessingSchema
>

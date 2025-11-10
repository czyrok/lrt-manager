import { z } from 'zod'

export const tokenSequenceProcessingSchema = z.object({
	tokenId: z.string().uuid(),
	tokenName: z.string(),
})

export type TokenSequenceProcessing = z.infer<
	typeof tokenSequenceProcessingSchema
>

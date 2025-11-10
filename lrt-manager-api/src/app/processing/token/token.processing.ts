import { z } from 'zod'

export const tokenProcessingSchema = z.object({
	tokenIdentity: z.string(),
	tokenName: z.string(),
})

export type TokenProcessing = z.infer<typeof tokenProcessingSchema>

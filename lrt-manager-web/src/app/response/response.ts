import { z } from 'zod'

export const responseSchema = z.object({
	success: z.boolean(),
	httpCode: z.number(),
	error: z.any(),
	data: z.any(),
})

export type Response = z.infer<typeof responseSchema>

import { z } from 'zod'

export const lrtRegExpLrtContextProcessingSchema = z.object({
	lrtRegExp: z.string(),
})

export type LrtRegExpLrtContextProcessing = z.infer<
	typeof lrtRegExpLrtContextProcessingSchema
>

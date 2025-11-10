import { z } from 'zod'

export const lrtSolutionNameLrtContextProcessingSchema = z.object({
	lrtSolutionName: z.string(),
})

export type LrtSolutionNameLrtContextProcessing = z.infer<
	typeof lrtSolutionNameLrtContextProcessingSchema
>

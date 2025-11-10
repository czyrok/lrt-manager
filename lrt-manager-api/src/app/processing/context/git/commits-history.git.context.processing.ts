import { z } from 'zod'

export const commitsHistoryGitContextProcessingSchema = z.object({
	commitsHistory: z.array(
		z.object({
			id: z.string(),
			message: z.string(),
			date: z.string(),
		})
	),
})

export type CommitsHistoryGitContextProcessing = z.infer<
	typeof commitsHistoryGitContextProcessingSchema
>

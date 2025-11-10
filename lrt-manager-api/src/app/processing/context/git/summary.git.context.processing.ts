import { z } from 'zod'
import { filePathFsContextProcessingSchema } from '../fs/file-path.fs.context.processing'
import { fileContentFsContextProcessingSchema } from '../fs/file-content.fs.context.processing'

export const summaryGitContextProcessingSchema = z.object({
	summary: z.array(
		filePathFsContextProcessingSchema.merge(
			fileContentFsContextProcessingSchema.partial()
		)
	),
})

export type SummaryGitContextProcessing = z.infer<
	typeof summaryGitContextProcessingSchema
>

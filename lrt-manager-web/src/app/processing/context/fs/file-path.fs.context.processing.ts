import { z } from 'zod'

export const filePathFsContextProcessingSchema = z.object({
	filePath: z.string(),
})

export type FilePathFsContextProcessing = z.infer<
	typeof filePathFsContextProcessingSchema
>

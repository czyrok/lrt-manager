import { z } from 'zod'

export const fileContentFsContextProcessingSchema = z.object({
	fileContent: z.string(),
})

export type FileContentFsContextProcessing = z.infer<
	typeof fileContentFsContextProcessingSchema
>

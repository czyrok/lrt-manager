import { z } from 'zod'
import { lrtFileWithoutRegExpLrtContextProcessingSchema } from './lrt-file-without-regexp.lrt.context.processing'

export const lrtFilesArrayWithoutRegExpLrtContextProcessingSchema = z.object({
	lrtFilesArray: z.array(lrtFileWithoutRegExpLrtContextProcessingSchema),
})

export type LrtFilesArrayWithoutRegExpLrtContextProcessing = z.infer<
	typeof lrtFilesArrayWithoutRegExpLrtContextProcessingSchema
>

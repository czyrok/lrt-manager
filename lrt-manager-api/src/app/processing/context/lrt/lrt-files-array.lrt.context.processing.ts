import { z } from 'zod'
import { lrtFileLrtContextProcessingSchema } from './lrt-file.lrt.context.processing'

export const lrtFilesArrayLrtContextProcessingSchema = z.object({
	lrtFilesArray: z.array(lrtFileLrtContextProcessingSchema),
})

export type LrtFilesArrayLrtContextProcessing = z.infer<
	typeof lrtFilesArrayLrtContextProcessingSchema
>

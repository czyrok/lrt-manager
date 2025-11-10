import { z } from 'zod'
import { lrtFileLineLrtContextProcessingSchema } from './lrt-file-line.lrt.context.processing'

export const lrtFilesTableLrtContextProcessingSchema = z.object({
	lrtFilesTable: z.array(lrtFileLineLrtContextProcessingSchema),
})

export type LrtFilesTableLrtContextProcessing = z.infer<
	typeof lrtFilesTableLrtContextProcessingSchema
>

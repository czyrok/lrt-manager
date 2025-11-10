import { z } from 'zod'
import { lrtFileLrtContextProcessingSchema } from './lrt-file.lrt.context.processing'

export const lrtFileWithoutRegExpLrtContextProcessingSchema =
	lrtFileLrtContextProcessingSchema.omit({ lrtRegExp: true })

export type LrtFileWithoutRegExpLrtContextProcessing = z.infer<
	typeof lrtFileWithoutRegExpLrtContextProcessingSchema
>

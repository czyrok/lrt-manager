import { z } from 'zod'
import { filePathFsContextProcessingSchema } from '../fs/file-path.fs.context.processing'
import { lrtRegExpLrtContextProcessingSchema } from './lrt-reg-exp.lrt.context.processing'

export const lrtFileLrtContextProcessingSchema =
	filePathFsContextProcessingSchema.merge(lrtRegExpLrtContextProcessingSchema)

export type LrtFileLrtContextProcessing = z.infer<
	typeof lrtFileLrtContextProcessingSchema
>

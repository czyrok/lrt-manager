import { z } from 'zod'
import { clientTrigramClientContextProcessingSchema } from '../client/client-trigram.client.context.processing'
import { lrtSolutionNameLrtContextProcessingSchema } from './lrt-solution-name.lrt.context.processing'
import { lrtFileWithoutRegExpLrtContextProcessingSchema } from './lrt-file-without-regexp.lrt.context.processing'

export const lrtFileLineLrtContextProcessingSchema =
	lrtSolutionNameLrtContextProcessingSchema
		.merge(lrtFileWithoutRegExpLrtContextProcessingSchema)
		.merge(clientTrigramClientContextProcessingSchema)

export type LrtFileLineLrtContextProcessing = z.infer<
	typeof lrtFileLineLrtContextProcessingSchema
>

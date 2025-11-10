import { z } from 'zod'
import { lrtFileDefinitionLrtContextProcessingSchema } from './lrt-file-definition.lrt.context.processing'

export const lrtFileDefinitionWithoutClientLrtContextProcessingSchema =
	lrtFileDefinitionLrtContextProcessingSchema.omit({ clientTrigram: true })

export type LrtFileDefinitionWithoutClientLrtContextProcessing = z.infer<
	typeof lrtFileDefinitionWithoutClientLrtContextProcessingSchema
>

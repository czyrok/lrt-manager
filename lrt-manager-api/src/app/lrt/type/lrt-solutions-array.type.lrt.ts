import { z } from 'zod'
import { lrtSolutionNameLrtContextProcessingSchema } from '../../processing/context/lrt/lrt-solution-name.lrt.context.processing'

export const lrtSolutionsArrayTypeLrtSchema = z.object({
	lrtSolutionsArray: z.array(
		lrtSolutionNameLrtContextProcessingSchema.shape.lrtSolutionName
	),
})

export type LrtSolutionsArrayTypeLrt = z.infer<
	typeof lrtSolutionsArrayTypeLrtSchema
>

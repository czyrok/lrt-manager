import { z } from 'zod'

export const categoriesListTypeSynchronizationLrtSchema = z.object({
	categoriesList: z.tuple([z.literal('git'), z.literal('sbc1')]),
})

export type CategoriesListTypeSynchronizationLrt = z.infer<
	typeof categoriesListTypeSynchronizationLrtSchema
>

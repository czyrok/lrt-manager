import { z } from 'zod'

export const categoriesListTypeSynchronizationLrtSchema = z.object({
	categoriesList: z.array(z.string()),
})

export type CategoriesListTypeSynchronizationLrt = z.infer<
	typeof categoriesListTypeSynchronizationLrtSchema
>

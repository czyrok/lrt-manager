import { z } from 'zod'
import { categoryTypeSynchronizationLrtSchema } from './category.type.synchronization.lrt'
import { categoryOptionSynchronizationContextProcessingSchema } from '../../../processing/context/synchronization/category-option.synchronization.context.processing'

export const selectedCategoryTypeSynchronizationLrtSchema = z
	.object({
		selectedCategory: categoryTypeSynchronizationLrtSchema.shape.category,
		selectedCategoryOption:
			categoryOptionSynchronizationContextProcessingSchema.pick({
				categoryOptionKey: true,
			}),
	})
	.partial({ selectedCategoryOption: true })

export type SelectedCategoryTypeSynchronizationLrt = z.infer<
	typeof selectedCategoryTypeSynchronizationLrtSchema
>

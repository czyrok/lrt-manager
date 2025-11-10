import { z } from 'zod'
import { stateLrtSequenceProcessingSchema } from './state.lrt.sequence.processing'

export const statesListLrtSequenceProcessingSchema = z.object({
	statesList: z.array(
		stateLrtSequenceProcessingSchema.omit({
			processingStatesList: true,
			data: true,
		})
	),
})

export type StatesListLrtSequenceProcessing = z.infer<
	typeof statesListLrtSequenceProcessingSchema
>

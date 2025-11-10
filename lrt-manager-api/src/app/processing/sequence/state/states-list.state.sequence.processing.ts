import { z } from 'zod'
import { stateSequenceProcessingSchema } from './state.sequence.processing'

export const statesListSequenceProcessingSchema = z.object({
	statesList: z.array(
		stateSequenceProcessingSchema.omit({
			processingStatesList: true,
			data: true,
		})
	),
})

export type StatesListSequenceProcessing = z.infer<
	typeof statesListSequenceProcessingSchema
>

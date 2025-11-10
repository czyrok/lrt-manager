import { z } from 'zod'
import { stateProcessingSchema } from '../../state/state.processing'
import { tokenSequenceProcessingSchema } from '../token/token.sequence.processing'
import { stageSequenceProcessingSchema } from '../stage/stage.sequence.processing'
import { additionalInfoSequenceProcessingSchema } from '../additional-info/additional-info.sequence.processing'

export const stateSequenceProcessingSchema = z
	.object({
		token: tokenSequenceProcessingSchema,
		stage: stageSequenceProcessingSchema,
		processingStatesList: z.array(stateProcessingSchema),
		data: z.any(),
	})
	.merge(additionalInfoSequenceProcessingSchema)

export type StateSequenceProcessing = z.infer<
	typeof stateSequenceProcessingSchema
>

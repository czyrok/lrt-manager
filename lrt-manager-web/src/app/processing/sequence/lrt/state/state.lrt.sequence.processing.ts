import { z } from 'zod'
import { stateSequenceProcessingSchema } from '../../state/state.sequence.processing'
import { additionalInfoLrtSequenceProcessingSchema } from '../additional-info/additional-info.lrt.sequence.processing'

export const stateLrtSequenceProcessingSchema =
	stateSequenceProcessingSchema.extend({
		additionalInfo:
			additionalInfoLrtSequenceProcessingSchema.shape.additionalInfo,
	})

export type StateLrtSequenceProcessing = z.infer<
	typeof stateLrtSequenceProcessingSchema
>

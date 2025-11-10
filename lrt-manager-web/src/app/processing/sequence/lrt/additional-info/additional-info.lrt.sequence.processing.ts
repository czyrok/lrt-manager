import { z } from 'zod'
import { additionalInfoSequenceProcessingSchema } from '../../additional-info/additional-info.sequence.processing'
import { clientTrigramClientContextProcessingSchema } from '../../../context/client/client-trigram.client.context.processing'
import { lrtSolutionNameLrtContextProcessingSchema } from '../../../context/lrt/lrt-solution-name.lrt.context.processing'

export const additionalInfoLrtSequenceProcessingSchema = z.object({
	additionalInfo: additionalInfoSequenceProcessingSchema.shape.additionalInfo
		.merge(clientTrigramClientContextProcessingSchema.partial())
		.merge(lrtSolutionNameLrtContextProcessingSchema.partial()),
})

export type AdditionalInfoLrtSequenceProcessing = z.infer<
	typeof additionalInfoLrtSequenceProcessingSchema
>

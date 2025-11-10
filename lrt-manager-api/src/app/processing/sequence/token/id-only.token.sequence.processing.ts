import { z } from 'zod'
import { tokenSequenceProcessingSchema } from './token.sequence.processing'

export const idOnlyTokenSequenceProcessingSchema =
	tokenSequenceProcessingSchema.pick({
		tokenId: true,
	})

export type IdOnlyTokenSequenceProcessing = z.infer<
	typeof idOnlyTokenSequenceProcessingSchema
>

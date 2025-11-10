import { z } from 'zod'
import { idOnlyTokenSequenceProcessingSchema } from './id-only.token.sequence.processing'

export const tokensIdListTokenSequenceProcessingSchema = z.object({
	tokensList: z.array(idOnlyTokenSequenceProcessingSchema),
})

export type TokensIdListTokenSequenceProcessing = z.infer<
	typeof tokensIdListTokenSequenceProcessingSchema
>

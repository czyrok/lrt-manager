import { z } from 'zod'
import { stageProcessingSchema } from '../stage/stage.processing'
import { tokenProcessingSchema } from '../token/token.processing'

export const stateProcessingSchema = z.object({
	token: tokenProcessingSchema,
	stage: stageProcessingSchema,
	data: z.any(),
	retryCount: z.number().min(0).max(5),
	// TODO: faire type erreur
	error: z.any().optional(),
})

export type StateProcessing = z.infer<typeof stateProcessingSchema>

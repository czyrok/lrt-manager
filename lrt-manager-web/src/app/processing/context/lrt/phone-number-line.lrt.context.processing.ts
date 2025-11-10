import { z } from 'zod'
import { clientTrigramClientContextProcessingSchema } from '../client/client-trigram.client.context.processing'
import { lrtSolutionNameLrtContextProcessingSchema } from './lrt-solution-name.lrt.context.processing'
import { phoneNumberLrtContextProcessingSchema } from './phone-number.lrt.context.processing'

export const phoneNumberLineLrtContextProcessingSchema =
	lrtSolutionNameLrtContextProcessingSchema
		.merge(phoneNumberLrtContextProcessingSchema)
		.merge(clientTrigramClientContextProcessingSchema)

export type PhoneNumberLineLrtContextProcessing = z.infer<
	typeof phoneNumberLineLrtContextProcessingSchema
>

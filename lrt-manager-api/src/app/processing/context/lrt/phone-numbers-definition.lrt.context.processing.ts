import { z } from 'zod'
import { clientTrigramClientContextProcessingSchema } from '../client/client-trigram.client.context.processing'
import { lrtSolutionNameLrtContextProcessingSchema } from './lrt-solution-name.lrt.context.processing'
import { phoneNumbersLrtContextProcessingSchema } from './phone-numbers.lrt.context.processing'

export const phoneNumbersDefinitionLrtContextProcessingSchema =
	lrtSolutionNameLrtContextProcessingSchema
		.merge(phoneNumbersLrtContextProcessingSchema)
		.merge(clientTrigramClientContextProcessingSchema)

export type PhoneNumbersDefinitionLrtContextProcessing = z.infer<
	typeof phoneNumbersDefinitionLrtContextProcessingSchema
>

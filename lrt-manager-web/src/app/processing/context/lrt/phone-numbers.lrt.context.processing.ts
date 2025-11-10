import { z } from 'zod'
import { phoneNumberLrtContextProcessingSchema } from './phone-number.lrt.context.processing'

export const phoneNumbersLrtContextProcessingSchema = z.object({
	phoneNumbers: z.array(
		phoneNumberLrtContextProcessingSchema.shape.phoneNumber
	),
})

export type PhoneNumbersLrtContextProcessing = z.infer<
	typeof phoneNumbersLrtContextProcessingSchema
>

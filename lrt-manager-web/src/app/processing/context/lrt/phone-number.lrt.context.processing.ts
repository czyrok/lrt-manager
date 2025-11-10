import { z } from 'zod'

export const phoneNumberLrtContextProcessingSchema = z.object({
	phoneNumber: z.string(),
})

export type PhoneNumberLrtContextProcessing = z.infer<
	typeof phoneNumberLrtContextProcessingSchema
>

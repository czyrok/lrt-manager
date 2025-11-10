import { z } from 'zod'
import { phoneNumberLineLrtContextProcessingSchema } from './phone-number-line.lrt.context.processing'

export const phoneNumbersTableLrtContextProcessingSchema = z.object({
	phoneNumbersTable: z.array(phoneNumberLineLrtContextProcessingSchema),
})

export type PhoneNumbersTableLrtContextProcessing = z.infer<
	typeof phoneNumbersTableLrtContextProcessingSchema
>

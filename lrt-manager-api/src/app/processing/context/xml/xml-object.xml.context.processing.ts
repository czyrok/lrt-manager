import { z } from 'zod'

export const xmlObjectXmlContextProcessingSchema = z.object({
	xmlObject: z.any(),
})

export type XmlObjectXmlContextProcessing = z.infer<
	typeof xmlObjectXmlContextProcessingSchema
>

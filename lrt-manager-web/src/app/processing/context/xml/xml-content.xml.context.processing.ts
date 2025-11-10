import { z } from 'zod'

export const xmlContentXmlContextProcessingSchema = z.object({
	xmlContent: z.string(),
})

export type XmlContentXmlContextProcessing = z.infer<
	typeof xmlContentXmlContextProcessingSchema
>

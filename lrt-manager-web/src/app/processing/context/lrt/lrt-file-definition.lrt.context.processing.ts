import { z } from 'zod'
import { clientTrigramClientContextProcessingSchema } from '../client/client-trigram.client.context.processing'
import { lrtFileLrtContextProcessingSchema } from './lrt-file.lrt.context.processing'
import { xmlContentXmlContextProcessingSchema } from '../xml/xml-content.xml.context.processing'

export const lrtFileDefinitionLrtContextProcessingSchema =
	xmlContentXmlContextProcessingSchema
		.merge(lrtFileLrtContextProcessingSchema.pick({ filePath: true }))
		.merge(clientTrigramClientContextProcessingSchema)

export type LrtFileDefinitionLrtContextProcessing = z.infer<
	typeof lrtFileDefinitionLrtContextProcessingSchema
>

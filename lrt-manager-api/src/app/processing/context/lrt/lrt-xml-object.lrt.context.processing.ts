import { z } from 'zod'
import { xmlObjectXmlContextProcessingSchema } from '../xml/xml-object.xml.context.processing'
import { lrtRegExpLrtContextProcessingSchema } from './lrt-reg-exp.lrt.context.processing'

export const lrtXmlObjectLrtContextProcessingSchema =
	xmlObjectXmlContextProcessingSchema.merge(
		lrtRegExpLrtContextProcessingSchema
	)

export type LrtXmlObjectLrtContextProcessing = z.infer<
	typeof lrtXmlObjectLrtContextProcessingSchema
>

import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { XmlObjectXmlContextProcessing } from '../context/xml/xml-object.xml.context.processing'
import { ClientTrigramClientContextProcessing } from '../context/client/client-trigram.client.context.processing'
import { LrtSolutionNameLrtContextProcessing } from '../context/lrt/lrt-solution-name.lrt.context.processing'
import { RouteLrtProcessing } from './route/route.lrt.processing'
import { PhoneNumbersTableLrtContextProcessing } from '../context/lrt/phone-numbers-table.lrt.context.processing'

export class AssembleForPhoneNumbersLrtProcessing extends Processing<
	Array<
		[
			XmlObjectXmlContextProcessing,
			ClientTrigramClientContextProcessing,
			LrtSolutionNameLrtContextProcessing
		]
	>,
	PhoneNumbersTableLrtContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(
			sequence,
			'assemble-for-phone-numbers-lrt',
			'Assembling phone numbers object'
		)
	}

	async process(
		sourceValue: Array<
			[
				XmlObjectXmlContextProcessing,
				ClientTrigramClientContextProcessing,
				LrtSolutionNameLrtContextProcessing
			]
		>,
		handler: HandlerProcessing<PhoneNumbersTableLrtContextProcessing>
	): Promise<void> {
		const phoneNumbersTable: PhoneNumbersTableLrtContextProcessing = {
			phoneNumbersTable: [],
		}

		for (const lrtFile of sourceValue) {
			const routes: Array<RouteLrtProcessing> =
				lrtFile[0].xmlObject?.[1]?.localRoutes ?? new Array()

			const phoneNumbers: Array<string> = routes
				.slice(1, routes.length - 1)
				.filter(
					(route: RouteLrtProcessing) =>
						route.route[0].user?.[0]?.['#text']
				)
				.map(
					(route: RouteLrtProcessing) =>
						route.route[0].user?.[0]?.['#text']
				)

			for (const phoneNumber of phoneNumbers) {
				phoneNumbersTable.phoneNumbersTable.push({
					phoneNumber: phoneNumber,
					lrtSolutionName: lrtFile[2].lrtSolutionName,
					clientTrigram: lrtFile[1].clientTrigram,
				})
			}
		}

		handler.next(phoneNumbersTable)
		handler.complete()
	}
}

import { LrtXmlObjectLrtContextProcessing } from '../context/lrt/lrt-xml-object.lrt.context.processing'
import { PhoneNumbersLrtContextProcessing } from '../context/lrt/phone-numbers.lrt.context.processing'
import { XmlObjectXmlContextProcessing } from '../context/xml/xml-object.xml.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { RouteLrtProcessing } from './route/route.lrt.processing'

export class AddPhoneNumbersLrtProcessing extends Processing<
	[LrtXmlObjectLrtContextProcessing, PhoneNumbersLrtContextProcessing],
	XmlObjectXmlContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(
			sequence,
			'add-phone-numbers-lrt',
			'Adding phone numbers for LRT file'
		)
	}

	async process(
		sourceValue: [
			LrtXmlObjectLrtContextProcessing,
			PhoneNumbersLrtContextProcessing
		],
		handler: HandlerProcessing<XmlObjectXmlContextProcessing>
	): Promise<void> {
		const routes: Array<RouteLrtProcessing> =
			sourceValue[0].xmlObject?.[1]?.localRoutes ?? new Array()

		for (const phoneNumber of sourceValue[1].phoneNumbers) {
			const testIfPhoneNumberExist: boolean = routes.find(
				(route: RouteLrtProcessing) =>
					route.route[0].user?.[0]?.['#text'] === phoneNumber
			)
				? true
				: false

			if (testIfPhoneNumberExist) continue

			const route: RouteLrtProcessing = {
				route: [
					{
						user: [
							{
								'#text': phoneNumber,
							},
						],
						':@': {
							'@_type': 'string',
						},
					},
					{
						next: [
							{
								'#text': sourceValue[0].lrtRegExp,
							},
						],
						':@': {
							'@_type': 'regex',
						},
					},
				],
			}

			routes.splice(routes.length - 1, 0, route)
		}

		handler.next({
			xmlObject: sourceValue[0].xmlObject,
		})
		handler.complete()
	}
}

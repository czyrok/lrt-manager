import { PhoneNumbersLrtContextProcessing } from '../context/lrt/phone-numbers.lrt.context.processing'
import { XmlObjectXmlContextProcessing } from '../context/xml/xml-object.xml.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { RouteLrtProcessing } from './route/route.lrt.processing'

export class RemovePhoneNumbersLrtProcessing extends Processing<
	[XmlObjectXmlContextProcessing, PhoneNumbersLrtContextProcessing],
	XmlObjectXmlContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(
			sequence,
			'remove-to-commit-git',
			'Removing phone numbers for LRT file'
		)
	}

	async process(
		sourceValue: [
			XmlObjectXmlContextProcessing,
			PhoneNumbersLrtContextProcessing
		],
		handler: HandlerProcessing<XmlObjectXmlContextProcessing>
	): Promise<void> {
		const routes: Array<RouteLrtProcessing> =
			sourceValue[0].xmlObject?.[1]?.localRoutes ?? new Array()

		for (const phoneNumber of sourceValue[1].phoneNumbers) {
			const phoneNumberRouteIndex: number = routes.findIndex(
				(route: RouteLrtProcessing) =>
					route.route[0].user?.[0]?.['#text'] === phoneNumber
			)

			if (phoneNumberRouteIndex >= 0) {
				routes.splice(phoneNumberRouteIndex, 1)
			}
		}

		handler.next({
			xmlObject: sourceValue[0].xmlObject,
		})
		handler.complete()
	}
}

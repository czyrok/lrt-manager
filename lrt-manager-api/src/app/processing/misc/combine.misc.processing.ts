import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'

export class CombineMiscProcessing<
	TSources extends Array<Object>,
	TResult extends Object
> extends Processing<TSources, TResult> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'combine-misc', 'Combine tuple in one result')
	}

	process(sourceValue: TSources, handler: HandlerProcessing<TResult>): void {
		let resultObject: Object = {}

		for (const source of sourceValue) {
			resultObject = {
				...resultObject,
				...source,
			}
		}

		handler.next(resultObject as TResult)
		handler.complete()
	}
}

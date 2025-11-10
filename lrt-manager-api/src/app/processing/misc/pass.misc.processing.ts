import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'

export class PassMiscProcessing<TValue> extends Processing<TValue, TValue> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'pass-misc', 'Passing the value')
	}

	process(sourceValue: TValue, handler: HandlerProcessing<TValue>): void {
		handler.next(sourceValue)
		handler.complete()
	}
}

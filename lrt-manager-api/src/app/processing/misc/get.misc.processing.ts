import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { OneTupleMiscProcessing } from './one-tuple/one-tuple.misc.processing'

export class GetMiscProcessing<
	TSources extends Array<unknown>,
	TIndex extends number
> extends Processing<TSources, OneTupleMiscProcessing<TSources, TIndex>> {
	public constructor(sequence: SequenceProcessing, private _number: TIndex) {
		super(sequence, 'get-misc', 'Get one of tuple')
	}

	private get number(): TIndex {
		return this._number
	}

	process(
		sourceValue: TSources,
		handler: HandlerProcessing<OneTupleMiscProcessing<TSources, TIndex>>
	): void {
		handler.next(
			sourceValue[this.number] as OneTupleMiscProcessing<TSources, TIndex>
		)
		handler.complete()
	}
}

import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'

export class DebugMiscProcessing<TSource, TResult> extends Processing<
	TSource,
	TResult
> {
	public constructor(
		sequence: SequenceProcessing,
		private _processing: Processing<TSource, TResult>,
		private _inputCallback?: (value: TSource) => TSource,
		private _outputCallback?: (value: TResult) => TResult
	) {
		super(sequence, 'debug-misc', 'Debug processing')
	}

	private get processing(): Processing<TSource, TResult> {
		return this._processing
	}

	private get inputCallback(): ((value: TSource) => TSource) | undefined {
		return this._inputCallback
	}

	private get outputCallback(): ((value: TResult) => TResult) | undefined {
		return this._outputCallback
	}

	async process(
		sourceValue: TSource,
		handler: HandlerProcessing<TResult>
	): Promise<void> {
		await this.processing.process(
			this.inputCallback ? this.inputCallback(sourceValue) : sourceValue,
			{
				...handler,
				next: (value: TResult, updateData?: boolean) => {
					if (this.outputCallback) this.outputCallback(value)

					handler.next(value, updateData)
				},
			}
		)
	}
}

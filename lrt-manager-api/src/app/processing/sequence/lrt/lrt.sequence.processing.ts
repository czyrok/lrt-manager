import { SequenceProcessing } from '../sequence.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { AdditionalInfoLrtSequenceProcessing } from './additional-info/additional-info.lrt.sequence.processing'
import { StateLrtSequenceProcessing } from './state/state.lrt.sequence.processing'

export abstract class LrtSequenceProcessing<
	TSource = any,
	TResult = any
> extends SequenceProcessing<
	TSource,
	TResult,
	StateLrtSequenceProcessing,
	AdditionalInfoLrtSequenceProcessing
> {
	public constructor(autoConfirm?: boolean) {
		super(autoConfirm)
	}

	public abstract declare(
		streamWrapper: StreamWrapperSequenceProcessing<TSource>
	): StreamWrapperSequenceProcessing<TResult>

	public confirmSequenceChanges(): void {
		if (!this.waitingConfirmationSubject.closed)
			this.waitingConfirmationSubject.next()
	}
}

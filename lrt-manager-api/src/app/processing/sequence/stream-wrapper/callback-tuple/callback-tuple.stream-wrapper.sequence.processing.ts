import { StreamWrapperSequenceProcessing } from '../stream-wrapper.sequence.processing'

export type CallbackTupleStreamWrapperSequenceProcessing<
	TSource,
	TResults extends Array<unknown>,
	TStreamWrapperCallbacks extends Array<
		(
			streamWrapper: StreamWrapperSequenceProcessing<TSource>
		) => StreamWrapperSequenceProcessing<unknown>
	> = []
> = TStreamWrapperCallbacks['length'] extends TResults['length']
	? TStreamWrapperCallbacks
	: CallbackTupleStreamWrapperSequenceProcessing<
			TSource,
			TResults,
			[
				...TStreamWrapperCallbacks,
				(
					streamWrapper: StreamWrapperSequenceProcessing<TSource>
				) => StreamWrapperSequenceProcessing<
					TResults[TStreamWrapperCallbacks['length']]
				>
			]
	  >

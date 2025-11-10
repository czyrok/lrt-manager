export type OneTupleMiscProcessing<
	TResults extends Array<unknown>,
	TIndex extends number,
	TCurrentResults extends Array<unknown> = []
> = TCurrentResults['length'] extends TIndex
	? TResults[TIndex]
	: OneTupleMiscProcessing<
			TResults,
			TIndex,
			[...TCurrentResults, TResults[TCurrentResults['length']]]
	  >

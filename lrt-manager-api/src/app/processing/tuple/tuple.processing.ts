import { Processing } from '../processing'

export type TupleProcessing<
	TSource,
	TResults extends Array<unknown>,
	TProcessings extends Array<Processing<TSource, unknown>> = []
> = TProcessings['length'] extends TResults['length']
	? TProcessings
	: TupleProcessing<
			TSource,
			TResults,
			[
				...TProcessings,
				Processing<TSource, TResults[TProcessings['length']]>
			]
	  >

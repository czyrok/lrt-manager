export interface HandlerProcessing<TValue> {
	getPassingRemainingCount: () => number
	next: (value: TValue, updateData?: boolean) => void
	skip: () => void
	complete: () => void
}

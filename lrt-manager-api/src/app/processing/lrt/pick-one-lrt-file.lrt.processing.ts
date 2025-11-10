import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { LrtFilesArrayWithoutRegExpLrtContextProcessing } from '../context/lrt/lrt-files-array-without-reg-exp.lrt.context.processing'
import { LrtFileWithoutRegExpLrtContextProcessing } from '../context/lrt/lrt-file-without-regexp.lrt.context.processing'

export class PickOneLrtFileLrtProcessing extends Processing<
	LrtFilesArrayWithoutRegExpLrtContextProcessing,
	LrtFileWithoutRegExpLrtContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'pick-one-lrt-file-lrt', 'Picking one of lrt file')
	}

	async process(
		sourceValue: LrtFilesArrayWithoutRegExpLrtContextProcessing,
		handler: HandlerProcessing<LrtFileWithoutRegExpLrtContextProcessing>
	): Promise<void> {
		for (const lrtFile of sourceValue.lrtFilesArray) {
			handler.next(lrtFile)
		}

		handler.complete()
	}
}

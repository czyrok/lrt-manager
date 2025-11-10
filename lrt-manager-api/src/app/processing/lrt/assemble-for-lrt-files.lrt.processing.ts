import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { ClientTrigramClientContextProcessing } from '../context/client/client-trigram.client.context.processing'
import { LrtSolutionNameLrtContextProcessing } from '../context/lrt/lrt-solution-name.lrt.context.processing'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { LrtFilesTableLrtContextProcessing } from '../context/lrt/lrt-files-table.lrt.context.processing'

export class AssembleForLrtFilesLrtProcessing extends Processing<
	Array<
		[
			FilePathFsContextProcessing,
			ClientTrigramClientContextProcessing,
			LrtSolutionNameLrtContextProcessing
		]
	>,
	LrtFilesTableLrtContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(
			sequence,
			'assemble-for-lrt-files-lrt',
			'Assembling LRT files object'
		)
	}

	async process(
		sourceValue: Array<
			[
				FilePathFsContextProcessing,
				ClientTrigramClientContextProcessing,
				LrtSolutionNameLrtContextProcessing
			]
		>,
		handler: HandlerProcessing<LrtFilesTableLrtContextProcessing>
	): Promise<void> {
		const lrtFilesTable: LrtFilesTableLrtContextProcessing = {
			lrtFilesTable: [],
		}

		for (const lrtFile of sourceValue) {
			lrtFilesTable.lrtFilesTable.push({
				filePath: lrtFile[0].filePath,
				lrtSolutionName: lrtFile[2].lrtSolutionName,
				clientTrigram: lrtFile[1].clientTrigram,
			})
		}

		handler.next(lrtFilesTable)
		handler.complete()
	}
}

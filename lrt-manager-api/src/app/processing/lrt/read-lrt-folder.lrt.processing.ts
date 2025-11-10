import { readdirSync } from 'fs'
import { lrtConfiguration } from '../../../configuration/lrt.configuration'
import { ClientTrigramClientContextProcessing } from '../context/client/client-trigram.client.context.processing'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { LrtSolutionNameLrtContextProcessing } from '../context/lrt/lrt-solution-name.lrt.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'

export class ReadLrtFolderLrtProcessing extends Processing<
	null,
	[
		FilePathFsContextProcessing,
		ClientTrigramClientContextProcessing,
		LrtSolutionNameLrtContextProcessing
	]
> {
	public constructor(
		sequence: SequenceProcessing,
		private _folderPath: string
	) {
		super(sequence, 'read-lrt-folder-lrt', 'Reading LRT folder')
	}

	private get folderPath(): string {
		return this._folderPath
	}

	async process(
		_sourceValue: null,
		handler: HandlerProcessing<
			[
				FilePathFsContextProcessing,
				ClientTrigramClientContextProcessing,
				LrtSolutionNameLrtContextProcessing
			]
		>
	): Promise<void> {
		const files: Array<string> = readdirSync(this.folderPath)

		for (const lrtSolution of lrtConfiguration.lrtSolutions) {
			for (const lrtSolutionFile of lrtSolution.lrtFilesArray) {
				const processedFilePath: string = lrtSolutionFile.filePath
					.replaceAll('.', '\\.')
					.split('[$TRIGRAM]')
					.join('(.*)')

				const fileNameRegEx: RegExp = new RegExp(
					`^${processedFilePath}$`,
					'i'
				)

				const filteredFiles: Array<string> = files.filter((file) =>
					fileNameRegEx.test(file)
				)

				for (const filteredFile of filteredFiles) {
					const fileClientTrigram: string =
						fileNameRegEx.exec(filteredFile)?.at(1) ?? 'Global'

					handler.next([
						{
							filePath: filteredFile,
						},
						{
							clientTrigram: fileClientTrigram,
						},
						{
							lrtSolutionName: lrtSolution.lrtSolutionName,
						},
					])
				}
			}
		}

		handler.complete()
	}
}

import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { ClientTrigramClientContextProcessing } from '../context/client/client-trigram.client.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { LrtFilesArrayLrtContextProcessing } from '../context/lrt/lrt-files-array.lrt.context.processing'
import { LrtFileLrtContextProcessing } from '../context/lrt/lrt-file.lrt.context.processing'

export class ReplaceClientTrigramLrtProcessing extends Processing<
	[LrtFilesArrayLrtContextProcessing, ClientTrigramClientContextProcessing],
	LrtFileLrtContextProcessing
> {
	public constructor(
		sequence: SequenceProcessing,
		private _templateFolderPath: string
	) {
		super(
			sequence,
			'replace-client-trigram-lrt',
			'Replacing client trigram for LRT route'
		)
	}

	private get templateFolderPath(): string {
		return this._templateFolderPath
	}

	async process(
		sourceValue: [
			LrtFilesArrayLrtContextProcessing,
			ClientTrigramClientContextProcessing
		],
		handler: HandlerProcessing<LrtFileLrtContextProcessing>
	): Promise<void> {
		for (const route of sourceValue[0].lrtFilesArray) {
			const clientFileName: string = route.filePath.replace(
				/(\[\$TRIGRAM\])/g,
				sourceValue[1].clientTrigram
			)

			const clientFilePath: string = this.templateFolderPath.replace(
				/(\[\$FILE_NAME\])/g,
				clientFileName
			)

			route.filePath = clientFilePath

			handler.next(route)
		}

		handler.complete()
	}
}

import { accessSync, rmSync, constants } from 'fs'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'

export class RemoveFileFsProcessing extends Processing<
	FilePathFsContextProcessing,
	null
> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'remove-file-fs', 'Removing file')
	}

	async process(
		sourceValue: FilePathFsContextProcessing,
		handler: HandlerProcessing<null>
	): Promise<void> {
		try {
			accessSync(sourceValue.filePath, constants.F_OK)
		} catch (error: unknown) {
			handler.next(null)
			handler.complete()

			return
		}

		rmSync(sourceValue.filePath)

		handler.next(null)
		handler.complete()
	}
}

import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HelperPath } from '../../path/helper.path'

export class CompleteFilePathLrtProcessing extends Processing<
	FilePathFsContextProcessing,
	FilePathFsContextProcessing
> {
	public constructor(
		sequence: SequenceProcessing,
		private _folderPath: string
	) {
		super(sequence, 'complete-file-path-lrt', 'Completing file path')
	}

	private get folderPath(): string {
		return this._folderPath
	}

	async process(
		sourceValue: FilePathFsContextProcessing,
		handler: HandlerProcessing<FilePathFsContextProcessing>
	): Promise<void> {
		sourceValue.filePath = HelperPath.join(
			this.folderPath,
			sourceValue.filePath
		)

		handler.next(sourceValue)
		handler.complete()
	}
}

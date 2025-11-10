import { rimrafSync } from 'rimraf'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class RemoveFolderFsProcessing extends Processing<null, null> {
	public constructor(
		sequence: SequenceProcessing,
		private _folderPath: string
	) {
		super(sequence, 'remove-folder-fs', 'Removing folder')
	}

	private get folderPath(): string {
		return this._folderPath
	}

	async process(
		_sourceValue: null,
		handler: HandlerProcessing<null>
	): Promise<void> {
		rimrafSync(this.folderPath)

		handler.next(null)
		handler.complete()
	}
}

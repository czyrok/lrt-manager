import { mkdir } from 'fs'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class CreateFolderFsProcessing extends Processing<null, null> {
	public constructor(
		sequence: SequenceProcessing,
		private _folderPath: string
	) {
		super(sequence, 'create-folder-fs', 'Creating folder')
	}

	private get folderPath(): string {
		return this._folderPath
	}

	async process(
		_sourceValue: null,
		handler: HandlerProcessing<null>
	): Promise<void> {
		mkdir(this.folderPath, (error: unknown) => {
			if (error) throw error

			handler.next(null)
			handler.complete()
		})
	}
}

import { rimrafSync } from 'rimraf'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class CleanFolderFsProcessing extends Processing<null, null> {
	public constructor(
		sequence: SequenceProcessing,
		private _folderPath: string
	) {
		super(sequence, 'clean-folder-fs', 'Cleaning folder')
	}

	private get folderPath(): string {
		return this._folderPath
	}

	async process(
		_sourceValue: null,
		handler: HandlerProcessing<null>
	): Promise<void> {
		rimrafSync(this.folderPath, {
			filter: (path: string) => {
				if (path.search('.git') >= 0) return false

				return true
			},
		})

		handler.next(null)
		handler.complete()
	}
}

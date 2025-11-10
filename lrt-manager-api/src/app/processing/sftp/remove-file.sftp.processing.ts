import Sftp from 'ssh2-sftp-client'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class RemoveFileSftpProcessing extends Processing<
	FilePathFsContextProcessing,
	null
> {
	public constructor(
		sequence: SequenceProcessing,
		private _sftpOptions?: Sftp.ConnectOptions
	) {
		super(sequence, 'remove-file-sftp', 'Removing file using SFTP')
	}

	private get sftpOptions(): Sftp.ConnectOptions | undefined {
		return this._sftpOptions
	}

	async process(
		sourceValue: FilePathFsContextProcessing,
		handler: HandlerProcessing<null>
	): Promise<void> {
		const client = new Sftp()

		await client.connect({
			port: 22,
			algorithms: {
				kex: ['diffie-hellman-group1-sha1'],
			},
			...this.sftpOptions,
		})

		if (await client.exists(sourceValue.filePath))
			await client.delete(sourceValue.filePath)

		await client.end()

		handler.next(null)
		handler.complete()
	}
}

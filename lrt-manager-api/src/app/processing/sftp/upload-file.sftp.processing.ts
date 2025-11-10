import Sftp from 'ssh2-sftp-client'
import { accessSync, constants } from 'fs'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class UploadFileSftpProcessing extends Processing<
	[FilePathFsContextProcessing, FilePathFsContextProcessing],
	null
> {
	public constructor(
		sequence: SequenceProcessing,
		private _sftpOptions?: Sftp.ConnectOptions
	) {
		super(sequence, 'upload-file-sftp', 'Uploading file using SFTP')
	}

	private get sftpOptions(): Sftp.ConnectOptions | undefined {
		return this._sftpOptions
	}

	async process(
		sourceValue: [FilePathFsContextProcessing, FilePathFsContextProcessing],
		handler: HandlerProcessing<null>
	): Promise<void> {
		const localPath: string = sourceValue[0].filePath
		const remotePath: string = sourceValue[1].filePath

		try {
			accessSync(localPath, constants.F_OK)
		} catch (error: unknown) {
			handler.skip()
			handler.complete()

			return
		}

		const client = new Sftp()

		await client.connect({
			port: 22,
			algorithms: {
				kex: ['diffie-hellman-group1-sha1'],
			},
			...this.sftpOptions,
		})

		await client.fastPut(localPath, remotePath)

		await client.end()

		handler.next(null)
		handler.complete()
	}
}

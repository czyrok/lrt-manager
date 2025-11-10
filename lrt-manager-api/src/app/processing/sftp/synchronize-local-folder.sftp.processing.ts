import Sftp from 'ssh2-sftp-client'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class SynchronizeLocalFolderSftpProcessing extends Processing<
	null,
	null
> {
	public constructor(
		sequence: SequenceProcessing,
		private _localFolderPath: string,
		private _remoteFolderPath: string,
		private _sftpOptions?: Sftp.ConnectOptions
	) {
		super(
			sequence,
			'synchronize-local-folder-sftp',
			'Synchronizing SFTP folder to local folder'
		)
	}

	private get localFolderPath(): string {
		return this._localFolderPath
	}

	private get remoteFolderPath(): string {
		return this._remoteFolderPath
	}

	private get sftpOptions(): Sftp.ConnectOptions | undefined {
		return this._sftpOptions
	}

	async process(
		_sourceValue: null,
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

		const files: Array<Sftp.FileInfo> = await client.list(
			this.remoteFolderPath
		)

		for (const file of files) {
			await client.fastGet(
				`${this.remoteFolderPath}/${file.name}`,
				`${this.localFolderPath}/${file.name}`
			)
		}

		await client.end()

		handler.next(null)
		handler.complete()
	}
}

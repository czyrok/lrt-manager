import Sftp from 'ssh2-sftp-client'
import { readdir } from 'fs'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { HelperPath } from '../../path/helper.path'

export class SynchronizeRemoteFolderSftpProcessing extends Processing<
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
			'synchronize-remote-folder-sftp',
			'Synchronizing local folder to remote SFTP folder'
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

		readdir(
			this.localFolderPath,
			async (error: unknown, data: Array<string>) => {
				if (error) throw error

				for (const fileName of data) {
					const localFilePath: string = HelperPath.join(
						this.localFolderPath,
						fileName
					)

					const remoteFilePath: string = HelperPath.join(
						this.remoteFolderPath,
						fileName
					)

					if (localFilePath.search('.git') >= 0) continue

					await client.fastPut(localFilePath, remoteFilePath)
				}

				await client.end()

				handler.next(null)
				handler.complete()
			}
		)
	}
}

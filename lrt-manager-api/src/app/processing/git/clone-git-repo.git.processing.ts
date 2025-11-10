import simpleGit, { SimpleGit } from 'simple-git'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { HelperPath } from '../../path/helper.path'

export class CloneGitRepoGitProcessing extends Processing<null, null> {
	public constructor(
		sequence: SequenceProcessing,
		private _repoLocalPath: string,
		private _remoteRepoBranch: string,
		private _remoteRepoUrl: string,
		private _remoteRepoSshPath: string
	) {
		super(sequence, 'clone-git-repo-git', 'Cloning Git repository')
	}

	private get repoLocalPath(): string {
		return this._repoLocalPath
	}

	private get remoteRepoBranch(): string {
		return this._remoteRepoBranch
	}

	private get remoteRepoUrl(): string {
		return this._remoteRepoUrl
	}

	private get remoteRepoSshPath(): string {
		return this._remoteRepoSshPath
	}

	async process(
		_sourceValue: null,
		handler: HandlerProcessing<null>
	): Promise<void> {
		const repo: SimpleGit = simpleGit(this.repoLocalPath).env(
			'GIT_SSH_COMMAND',
			`ssh -o StrictHostKeyChecking=no -i ${HelperPath.join(
				this.remoteRepoSshPath
			)}`
		)

		await repo.clone(this.remoteRepoUrl, this.repoLocalPath, [
			'-b',
			this.remoteRepoBranch,
			'--single-branch',
		])

		handler.next(null)
		handler.complete()
	}
}

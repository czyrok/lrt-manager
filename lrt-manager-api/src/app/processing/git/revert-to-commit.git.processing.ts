import simpleGit, { SimpleGit } from 'simple-git'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { HelperPath } from '../../path/helper.path'

export class RevertToCommitGitProcessing extends Processing<null, null> {
	public constructor(
		sequence: SequenceProcessing,
		private _commitIdsRange: string,
		private _commitMessage: string,
		private _repoLocalPath: string,
		private _remoteRepoBranch: string,
		private _remoteRepoSshPath: string
	) {
		super(
			sequence,
			'revert-to-commit-git',
			'Reverting Git repository to commit'
		)
	}

	private get commitIdsRange(): string {
		return this._commitIdsRange
	}

	private get commitMessage(): string {
		return this._commitMessage
	}

	private get repoLocalPath(): string {
		return this._repoLocalPath
	}

	private get remoteRepoBranch(): string {
		return this._remoteRepoBranch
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

		await repo.revert(this.commitIdsRange)

		await repo.add('.')
		await repo.commit(
			`${new Date().toLocaleString()} => ${this.commitMessage}`
		)

		await repo.push('origin', this.remoteRepoBranch)

		handler.next(null)
		handler.complete()
	}
}

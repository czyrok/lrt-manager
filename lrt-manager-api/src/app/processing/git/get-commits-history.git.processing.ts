import simpleGit, { DefaultLogFields, LogResult, SimpleGit } from 'simple-git'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { HelperPath } from '../../path/helper.path'
import { CommitsHistoryGitContextProcessing } from '../context/git/commits-history.git.context.processing'

export class GetCommitsHistoryGitProcessing extends Processing<
	null,
	CommitsHistoryGitContextProcessing
> {
	public constructor(
		sequence: SequenceProcessing,
		private _repoLocalPath: string,
		private _remoteRepoSshPath: string
	) {
		super(
			sequence,
			'get-commits-history-git',
			'Getting Git repository commits history'
		)
	}

	private get repoLocalPath(): string {
		return this._repoLocalPath
	}

	private get remoteRepoSshPath(): string {
		return this._remoteRepoSshPath
	}

	async process(
		_sourceValue: null,
		handler: HandlerProcessing<CommitsHistoryGitContextProcessing>
	): Promise<void> {
		const repo: SimpleGit = simpleGit(this.repoLocalPath).env(
			'GIT_SSH_COMMAND',
			`ssh -o StrictHostKeyChecking=no -i ${HelperPath.join(
				this.remoteRepoSshPath
			)}`
		)

		const commitsHistory: CommitsHistoryGitContextProcessing = {
			commitsHistory: new Array(),
		}

		const repoLogs: LogResult<DefaultLogFields> = await repo.log()

		for (const repoLog of repoLogs.all) {
			commitsHistory.commitsHistory.push({
				id: repoLog.hash.slice(0, 8),
				message: repoLog.message,
				date: repoLog.date,
			})
		}

		handler.next(commitsHistory)
		handler.complete()
	}
}

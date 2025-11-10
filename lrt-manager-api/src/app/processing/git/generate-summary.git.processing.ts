import simpleGit, { SimpleGit, StatusResult } from 'simple-git'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { HelperPath } from '../../path/helper.path'
import { SummaryGitContextProcessing } from '../context/git/summary.git.context.processing'

export class GenerateSummaryGitProcessing extends Processing<
	null,
	SummaryGitContextProcessing
> {
	public constructor(
		sequence: SequenceProcessing,
		private _repoLocalPath: string,
		private _remoteRepoSshPath: string
	) {
		super(
			sequence,
			'generate-summary-git',
			'Generating Git repository summary'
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
		handler: HandlerProcessing<SummaryGitContextProcessing>
	): Promise<void> {
		const repo: SimpleGit = simpleGit(this.repoLocalPath).env(
			'GIT_SSH_COMMAND',
			`ssh -o StrictHostKeyChecking=no -i ${HelperPath.join(
				this.remoteRepoSshPath
			)}`
		)

		// Use git status instead of git diff summary to have files and untracked files in the summary untracked when file was deleted
		const repotStatus: StatusResult = await repo.status()

		const returnedRepoDiffSummary: SummaryGitContextProcessing = {
			summary: [],
		}

		for (const fileObject of repotStatus.files) {
			returnedRepoDiffSummary.summary.push({
				filePath: fileObject.path,
			})
		}

		handler.next(returnedRepoDiffSummary)
		handler.complete()
	}
}

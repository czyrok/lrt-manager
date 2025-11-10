import { RemoveFolderFsProcessing } from '../../fs/remove-folder.fs.processing'
import { SynchronizeLocalFolderSftpProcessing } from '../../sftp/synchronize-local-folder.sftp.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { CreateFolderFsProcessing } from '../../fs/create-folder.fs.processing'
import { CloneGitRepoGitProcessing } from '../../git/clone-git-repo.git.processing'
import { CleanFolderFsProcessing } from '../../fs/clean-folder.fs.processing'
import { TraceAllGitProcessing } from '../../git/trace-all.git.processing'
import { CompleteSummaryXmlGzProcessing } from '../../xml-gz/complete-summary.xml-gz.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'
import { GenerateSummaryGitProcessing } from '../../git/generate-summary.git.processing'

export class SynchronizeUsingSbcLrtSequenceProcessing extends LrtSequenceProcessing<
	null,
	null
> {
	public constructor(author: string) {
		super()

		this.init({
			source: null,
			name: 'SBC-synchronization sequence using SBC 1',
			additionalInfo: {
				author: author,
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<null>
	): StreamWrapperSequenceProcessing<null> {
		return streamWrapper
			.pipe(
				new RemoveFolderFsProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER
				)
			)
			.pipe(
				new CreateFolderFsProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER
				)
			)
			.pipe(
				new CloneGitRepoGitProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER,
					process.env.LRT_FILES_GIT_REPO_BRANCH,
					process.env.LRT_FILES_GIT_REPO_URL,
					process.env.LRT_FILES_GIT_REPO_SSH_KEY_FILE
				)
			)
			.pipe(
				new CleanFolderFsProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER
				)
			)
			.pipe(
				new SynchronizeLocalFolderSftpProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER,
					process.env.SBC_REMOTE_LRT_FOLDER,
					{
						host: process.env.SBC_SFTP_HOST_1,
						username: process.env.SBC_SFTP_USERNAME_1,
						password: process.env.SBC_SFTP_PASSWORD_1,
					}
				)
			)
			.pipe(
				new GenerateSummaryGitProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER,
					process.env.LRT_FILES_GIT_REPO_SSH_KEY_FILE
				)
			)
			.pipe(
				new CompleteSummaryXmlGzProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER
				)
			)
			.barrier()
			.wait(this.waitingConfirmationSubject)
			.pipe(
				new TraceAllGitProcessing(
					this,
					this.formatObject(this.state.additionalInfo),
					process.env.SBC_LOCAL_LRT_FOLDER,
					process.env.LRT_FILES_GIT_REPO_BRANCH,
					process.env.LRT_FILES_GIT_REPO_SSH_KEY_FILE
				)
			)
	}
}

import { RemoveFolderFsProcessing } from '../../fs/remove-folder.fs.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { CreateFolderFsProcessing } from '../../fs/create-folder.fs.processing'
import { CloneGitRepoGitProcessing } from '../../git/clone-git-repo.git.processing'
import { RevertToCommitGitProcessing } from '../../git/revert-to-commit.git.processing'
import { CleanUpFolderSftpProcessing } from '../../sftp/clean-up-folder.sftp.processing'
import { SynchronizeRemoteFolderSftpProcessing } from '../../sftp/synchronize-remote-folder.sftp.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'

export class ResetFromGitCommitLrtSequenceProcessing extends LrtSequenceProcessing<
	null,
	null
> {
	public constructor(author: string, private _commitIdsRange: string) {
		super(true)

		this.init({
			source: null,
			name: 'SBC-resetting sequence from git commit',
			additionalInfo: {
				author: author,
			},
		})
	}

	private get commitIdsRange(): string {
		return this._commitIdsRange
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
				new RevertToCommitGitProcessing(
					this,
					this.commitIdsRange,
					'Ceci est un test',
					process.env.SBC_LOCAL_LRT_FOLDER,
					process.env.LRT_FILES_GIT_REPO_BRANCH,
					process.env.LRT_FILES_GIT_REPO_SSH_KEY_FILE
				)
			)
			.pipe(
				new CleanUpFolderSftpProcessing(
					this,
					process.env.SBC_REMOTE_LRT_FOLDER,
					{
						host: process.env.SBC_SFTP_HOST_1,
						username: process.env.SBC_SFTP_USERNAME_1,
						password: process.env.SBC_SFTP_PASSWORD_1,
					}
				)
			)
			.pipe(
				new CleanUpFolderSftpProcessing(
					this,
					process.env.SBC_REMOTE_LRT_FOLDER,
					{
						host: process.env.SBC_SFTP_HOST_2,
						username: process.env.SBC_SFTP_USERNAME_2,
						password: process.env.SBC_SFTP_PASSWORD_2,
					}
				)
			)
			.pipe(
				new SynchronizeRemoteFolderSftpProcessing(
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
				new SynchronizeRemoteFolderSftpProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER,
					process.env.SBC_REMOTE_LRT_FOLDER,
					{
						host: process.env.SBC_SFTP_HOST_2,
						username: process.env.SBC_SFTP_USERNAME_2,
						password: process.env.SBC_SFTP_PASSWORD_2,
					}
				)
			)
	}
}

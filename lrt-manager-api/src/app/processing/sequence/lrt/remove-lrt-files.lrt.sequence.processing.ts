import { LrtFilesArrayWithoutRegExpLrtContextProcessing } from '../../context/lrt/lrt-files-array-without-reg-exp.lrt.context.processing'
import { RemoveFileFsProcessing } from '../../fs/remove-file.fs.processing'
import { GenerateSummaryGitProcessing } from '../../git/generate-summary.git.processing'
import { TraceAllGitProcessing } from '../../git/trace-all.git.processing'
import { CompleteFilePathLrtProcessing } from '../../lrt/complete-file-path.lrt.processing'
import { PickOneLrtFileLrtProcessing } from '../../lrt/pick-one-lrt-file.lrt.processing'
import { GetMiscProcessing } from '../../misc/get.misc.processing'
import { RemoveFileSftpProcessing } from '../../sftp/remove-file.sftp.processing'
import { CompleteSummaryXmlGzProcessing } from '../../xml-gz/complete-summary.xml-gz.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'

export class RemoveLrtFilesLrtSequenceProcessing extends LrtSequenceProcessing<
	LrtFilesArrayWithoutRegExpLrtContextProcessing,
	null
> {
	public constructor(
		source: LrtFilesArrayWithoutRegExpLrtContextProcessing,
		author: string
	) {
		super()

		this.init({
			source: source,
			name: 'LRT-files-removing sequence',
			additionalInfo: {
				author: author,
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<LrtFilesArrayWithoutRegExpLrtContextProcessing>
	): StreamWrapperSequenceProcessing<null> {
		return streamWrapper
			.parallel<[null, null]>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<LrtFilesArrayWithoutRegExpLrtContextProcessing>
				) => {
					return streamWrapper
						.pipe(new PickOneLrtFileLrtProcessing(this))
						.pipe(
							new CompleteFilePathLrtProcessing(
								this,
								process.env.SBC_LOCAL_LRT_FOLDER
							)
						)
						.pipe(new RemoveFileFsProcessing(this))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<LrtFilesArrayWithoutRegExpLrtContextProcessing>
				) => {
					return streamWrapper
						.pipe(new PickOneLrtFileLrtProcessing(this))
						.pipe(
							new CompleteFilePathLrtProcessing(
								this,
								process.env.SBC_REMOTE_LRT_FOLDER
							)
						)
						.synchronize<[null, null]>([
							new RemoveFileSftpProcessing(this, {
								host: process.env.SBC_SFTP_HOST_1,
								username: process.env.SBC_SFTP_USERNAME_1,
								password: process.env.SBC_SFTP_PASSWORD_1,
							}),
							new RemoveFileSftpProcessing(this, {
								host: process.env.SBC_SFTP_HOST_2,
								username: process.env.SBC_SFTP_USERNAME_2,
								password: process.env.SBC_SFTP_PASSWORD_2,
							}),
						])
						.barrier()
				},
			])
			.pipe(new GetMiscProcessing(this, 0))
			.barrier()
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

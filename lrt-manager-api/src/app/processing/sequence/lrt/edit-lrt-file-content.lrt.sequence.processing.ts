import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'
import { FilePathFsContextProcessing } from '../../context/fs/file-path.fs.context.processing'
import { GetMiscProcessing } from '../../misc/get.misc.processing'
import { SaveContentXmlGzProcessing } from '../../xml-gz/save-content.xml-gz.processing'
import { CompleteFilePathLrtProcessing } from '../../lrt/complete-file-path.lrt.processing'
import { XmlContentXmlContextProcessing } from '../../context/xml/xml-content.xml.context.processing'
import { UploadFileSftpProcessing } from '../../sftp/upload-file.sftp.processing'
import { GenerateSummaryGitProcessing } from '../../git/generate-summary.git.processing'
import { CompleteSummaryXmlGzProcessing } from '../../xml-gz/complete-summary.xml-gz.processing'
import { TraceAllGitProcessing } from '../../git/trace-all.git.processing'

export class EditLrtFileContentLrtSequenceProcessing extends LrtSequenceProcessing<
	[FilePathFsContextProcessing, XmlContentXmlContextProcessing],
	null
> {
	public constructor(
		source: [FilePathFsContextProcessing, XmlContentXmlContextProcessing],
		author: string
	) {
		super()

		this.init({
			source: source,
			name: 'LRT-file-content-Editing sequence',
			additionalInfo: {
				author: author,
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<
			[FilePathFsContextProcessing, XmlContentXmlContextProcessing]
		>
	): StreamWrapperSequenceProcessing<null> {
		return streamWrapper
			.parallel<
				[FilePathFsContextProcessing, FilePathFsContextProcessing]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							FilePathFsContextProcessing,
							XmlContentXmlContextProcessing
						]
					>
				) => {
					return streamWrapper
						.parallel<
							[
								FilePathFsContextProcessing,
								XmlContentXmlContextProcessing
							]
						>([
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										FilePathFsContextProcessing,
										XmlContentXmlContextProcessing
									]
								>
							) => {
								return streamWrapper
									.pipe(new GetMiscProcessing(this, 0))
									.pipe(
										new CompleteFilePathLrtProcessing(
											this,
											process.env.SBC_LOCAL_LRT_FOLDER
										)
									)
							},
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										FilePathFsContextProcessing,
										XmlContentXmlContextProcessing
									]
								>
							) => {
								return streamWrapper.pipe(
									new GetMiscProcessing(this, 1)
								)
							},
						])
						.synchronize<[null, FilePathFsContextProcessing]>([
							new SaveContentXmlGzProcessing(this),
							new GetMiscProcessing(this, 0),
						])
						.pipe(new GetMiscProcessing(this, 1))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							FilePathFsContextProcessing,
							XmlContentXmlContextProcessing
						]
					>
				) => {
					return streamWrapper
						.pipe(new GetMiscProcessing(this, 0))
						.pipe(
							new CompleteFilePathLrtProcessing(
								this,
								process.env.SBC_REMOTE_LRT_FOLDER
							)
						)
				},
			])
			.synchronize<[null, null]>([
				new UploadFileSftpProcessing(this, {
					host: process.env.SBC_SFTP_HOST_1,
					username: process.env.SBC_SFTP_USERNAME_1,
					password: process.env.SBC_SFTP_PASSWORD_1,
				}),
				new UploadFileSftpProcessing(this, {
					host: process.env.SBC_SFTP_HOST_2,
					username: process.env.SBC_SFTP_USERNAME_2,
					password: process.env.SBC_SFTP_PASSWORD_2,
				}),
			])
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

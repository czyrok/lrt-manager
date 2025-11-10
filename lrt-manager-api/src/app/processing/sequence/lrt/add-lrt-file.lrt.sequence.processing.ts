import { HelperPath } from '../../../path/helper.path'
import { ClientTrigramClientContextProcessing } from '../../context/client/client-trigram.client.context.processing'
import { FilePathFsContextProcessing } from '../../context/fs/file-path.fs.context.processing'
import { LrtFilesArrayLrtContextProcessing } from '../../context/lrt/lrt-files-array.lrt.context.processing'
import { XmlContentXmlContextProcessing } from '../../context/xml/xml-content.xml.context.processing'
import { GenerateSummaryGitProcessing } from '../../git/generate-summary.git.processing'
import { TraceAllGitProcessing } from '../../git/trace-all.git.processing'
import { ReplaceClientTrigramLrtProcessing } from '../../lrt/replace-client-trigram.lrt.processing'
import { GetMiscProcessing } from '../../misc/get.misc.processing'
import { UploadFileSftpProcessing } from '../../sftp/upload-file.sftp.processing'
import { CompleteSummaryXmlGzProcessing } from '../../xml-gz/complete-summary.xml-gz.processing'
import { SaveContentXmlGzProcessing } from '../../xml-gz/save-content.xml-gz.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'

export class AddLrtFileLrtSequenceProcessing extends LrtSequenceProcessing<
	[
		XmlContentXmlContextProcessing,
		LrtFilesArrayLrtContextProcessing,
		ClientTrigramClientContextProcessing
	],
	null
> {
	public constructor(
		source: [
			XmlContentXmlContextProcessing,
			LrtFilesArrayLrtContextProcessing,
			ClientTrigramClientContextProcessing
		],
		author: string,
		solution: string
	) {
		super()

		this.init({
			source: source,
			name: 'LRT-file-adding sequence',
			additionalInfo: {
				author: author,
				clientTrigram: source[2].clientTrigram,
				lrtSolutionName: solution,
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<
			[
				XmlContentXmlContextProcessing,
				LrtFilesArrayLrtContextProcessing,
				ClientTrigramClientContextProcessing
			]
		>
	): StreamWrapperSequenceProcessing<null> {
		return streamWrapper
			.parallel<
				[
					[FilePathFsContextProcessing, FilePathFsContextProcessing],
					XmlContentXmlContextProcessing
				]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							XmlContentXmlContextProcessing,
							LrtFilesArrayLrtContextProcessing,
							ClientTrigramClientContextProcessing
						]
					>
				) => {
					return streamWrapper
						.synchronize<
							[
								LrtFilesArrayLrtContextProcessing,
								ClientTrigramClientContextProcessing
							]
						>([
							new GetMiscProcessing(this, 1),
							new GetMiscProcessing(this, 2),
						])
						.synchronize([
							new ReplaceClientTrigramLrtProcessing(
								this,
								HelperPath.join(
									process.env.SBC_LOCAL_LRT_FOLDER,
									'[$FILE_NAME]'
								)
							),
							new ReplaceClientTrigramLrtProcessing(
								this,
								HelperPath.join(
									process.env.SBC_REMOTE_LRT_FOLDER,
									'[$FILE_NAME]'
								)
							),
						])
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							XmlContentXmlContextProcessing,
							LrtFilesArrayLrtContextProcessing,
							ClientTrigramClientContextProcessing
						]
					>
				) => {
					return streamWrapper.pipe(new GetMiscProcessing(this, 0))
				},
			])
			.parallel<
				[FilePathFsContextProcessing, FilePathFsContextProcessing]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								FilePathFsContextProcessing,
								FilePathFsContextProcessing
							],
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
										[
											FilePathFsContextProcessing,
											FilePathFsContextProcessing
										],
										XmlContentXmlContextProcessing
									]
								>
							) => {
								return streamWrapper
									.pipe(new GetMiscProcessing(this, 0))
									.pipe(new GetMiscProcessing(this, 0))
							},
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										[
											FilePathFsContextProcessing,
											FilePathFsContextProcessing
										],
										XmlContentXmlContextProcessing
									]
								>
							) => {
								return streamWrapper.pipe(
									new GetMiscProcessing(this, 1)
								)
							},
						])
						.synchronize<[FilePathFsContextProcessing, null]>([
							new GetMiscProcessing(this, 0),
							new SaveContentXmlGzProcessing(this),
						])
						.pipe(new GetMiscProcessing(this, 0))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								FilePathFsContextProcessing,
								FilePathFsContextProcessing
							],
							XmlContentXmlContextProcessing
						]
					>
				) => {
					return streamWrapper
						.pipe(new GetMiscProcessing(this, 0))
						.pipe(new GetMiscProcessing(this, 1))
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

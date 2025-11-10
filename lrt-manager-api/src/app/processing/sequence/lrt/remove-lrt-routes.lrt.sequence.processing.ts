import { ClientTrigramClientContextProcessing } from '../../context/client/client-trigram.client.context.processing'
import { FilePathFsContextProcessing } from '../../context/fs/file-path.fs.context.processing'
import { PhoneNumbersLrtContextProcessing } from '../../context/lrt/phone-numbers.lrt.context.processing'
import { XmlObjectXmlContextProcessing } from '../../context/xml/xml-object.xml.context.processing'
import { GetMiscProcessing } from '../../misc/get.misc.processing'
import { PassMiscProcessing } from '../../misc/pass.misc.processing'
import { OpenFileXmlGzProcessing } from '../../xml-gz/open-file.xml-gz.processing'
import { SaveFileXmlGzProcessing } from '../../xml-gz/save-file.xml-gz.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { UploadFileSftpProcessing } from '../../sftp/upload-file.sftp.processing'
import { TraceAllGitProcessing } from '../../git/trace-all.git.processing'
import { CompleteSummaryXmlGzProcessing } from '../../xml-gz/complete-summary.xml-gz.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'
import { GenerateSummaryGitProcessing } from '../../git/generate-summary.git.processing'
import { RemovePhoneNumbersLrtProcessing } from '../../lrt/remove-phone-numbers.lrt.processing'
import { ReadLrtFolderLrtProcessing } from '../../lrt/read-lrt-folder.lrt.processing'
import { CompleteFilePathLrtProcessing } from '../../lrt/complete-file-path.lrt.processing'
import { LrtSolutionNameLrtContextProcessing } from '../../context/lrt/lrt-solution-name.lrt.context.processing'

export class RemoveLrtRoutesLrtSequenceProcessing extends LrtSequenceProcessing<
	PhoneNumbersLrtContextProcessing,
	null
> {
	public constructor(
		source: PhoneNumbersLrtContextProcessing,
		author: string
	) {
		super()

		this.init({
			source: source,
			name: 'SBC-LRT-routes-removing sequence',
			additionalInfo: {
				author: author,
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<PhoneNumbersLrtContextProcessing>
	): StreamWrapperSequenceProcessing<null> {
		return streamWrapper
			.parallel<
				[
					[
						FilePathFsContextProcessing,
						[
							XmlObjectXmlContextProcessing,
							FilePathFsContextProcessing
						]
					],
					PhoneNumbersLrtContextProcessing
				]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<PhoneNumbersLrtContextProcessing>
				) => {
					return streamWrapper
						.barrier()
						.pipe(
							new ReadLrtFolderLrtProcessing(
								this,
								process.env.SBC_LOCAL_LRT_FOLDER
							)
						)
						.parallel([
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										FilePathFsContextProcessing,
										ClientTrigramClientContextProcessing,
										LrtSolutionNameLrtContextProcessing
									]
								>
							) => {
								return streamWrapper.pipe(
									new GetMiscProcessing(this, 0)
								)
							},
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										FilePathFsContextProcessing,
										ClientTrigramClientContextProcessing,
										LrtSolutionNameLrtContextProcessing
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
									.synchronize([
										new OpenFileXmlGzProcessing(this),
										new PassMiscProcessing(this),
									])
							},
						])
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<PhoneNumbersLrtContextProcessing>
				) => {
					return streamWrapper.pipe(new PassMiscProcessing(this))
				},
			])
			.parallel<
				[
					FilePathFsContextProcessing,
					FilePathFsContextProcessing,
					XmlObjectXmlContextProcessing
				]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								FilePathFsContextProcessing,
								[
									XmlObjectXmlContextProcessing,
									FilePathFsContextProcessing
								]
							],
							PhoneNumbersLrtContextProcessing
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
								[
									XmlObjectXmlContextProcessing,
									FilePathFsContextProcessing
								]
							],
							PhoneNumbersLrtContextProcessing
						]
					>
				) => {
					return streamWrapper
						.pipe(new GetMiscProcessing(this, 0))
						.pipe(new GetMiscProcessing(this, 1))
						.pipe(new GetMiscProcessing(this, 1))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								FilePathFsContextProcessing,
								[
									XmlObjectXmlContextProcessing,
									FilePathFsContextProcessing
								]
							],
							PhoneNumbersLrtContextProcessing
						]
					>
				) => {
					return streamWrapper
						.parallel<
							[
								XmlObjectXmlContextProcessing,
								PhoneNumbersLrtContextProcessing
							]
						>([
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										[
											FilePathFsContextProcessing,
											[
												XmlObjectXmlContextProcessing,
												FilePathFsContextProcessing
											]
										],
										PhoneNumbersLrtContextProcessing
									]
								>
							) => {
								return streamWrapper
									.pipe(new GetMiscProcessing(this, 0))
									.pipe(new GetMiscProcessing(this, 1))
									.pipe(new GetMiscProcessing(this, 0))
							},
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										[
											FilePathFsContextProcessing,
											[
												XmlObjectXmlContextProcessing,
												FilePathFsContextProcessing
											]
										],
										PhoneNumbersLrtContextProcessing
									]
								>
							) => {
								return streamWrapper.pipe(
									new GetMiscProcessing(this, 1)
								)
							},
						])
						.pipe(new RemovePhoneNumbersLrtProcessing(this))
				},
			])
			.parallel<
				[FilePathFsContextProcessing, FilePathFsContextProcessing]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							FilePathFsContextProcessing,
							FilePathFsContextProcessing,
							XmlObjectXmlContextProcessing
						]
					>
				) => {
					return streamWrapper
						.synchronize<
							[
								FilePathFsContextProcessing,
								XmlObjectXmlContextProcessing
							]
						>([
							new GetMiscProcessing(this, 1),
							new GetMiscProcessing(this, 2),
						])
						.synchronize<[FilePathFsContextProcessing, null]>([
							new GetMiscProcessing(this, 0),
							new SaveFileXmlGzProcessing(this),
						])
						.pipe(new GetMiscProcessing(this, 0))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							FilePathFsContextProcessing,
							FilePathFsContextProcessing,
							XmlObjectXmlContextProcessing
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

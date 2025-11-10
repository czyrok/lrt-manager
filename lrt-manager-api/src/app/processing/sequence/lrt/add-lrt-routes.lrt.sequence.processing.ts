import { ClientTrigramClientContextProcessing } from '../../context/client/client-trigram.client.context.processing'
import { FilePathFsContextProcessing } from '../../context/fs/file-path.fs.context.processing'
import { PhoneNumbersLrtContextProcessing } from '../../context/lrt/phone-numbers.lrt.context.processing'
import { XmlObjectXmlContextProcessing } from '../../context/xml/xml-object.xml.context.processing'
import { GetMiscProcessing } from '../../misc/get.misc.processing'
import { PassMiscProcessing } from '../../misc/pass.misc.processing'
import { OpenFileXmlGzProcessing } from '../../xml-gz/open-file.xml-gz.processing'
import { SaveFileXmlGzProcessing } from '../../xml-gz/save-file.xml-gz.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { ReplaceClientTrigramLrtProcessing } from '../../lrt/replace-client-trigram.lrt.processing'
import { CombineMiscProcessing } from '../../misc/combine.misc.processing'
import { UploadFileSftpProcessing } from '../../sftp/upload-file.sftp.processing'
import { LrtFilesArrayLrtContextProcessing } from '../../context/lrt/lrt-files-array.lrt.context.processing'
import { LrtFileLrtContextProcessing } from '../../context/lrt/lrt-file.lrt.context.processing'
import { LrtXmlObjectLrtContextProcessing } from '../../context/lrt/lrt-xml-object.lrt.context.processing'
import { TraceAllGitProcessing } from '../../git/trace-all.git.processing'
import { HelperPath } from '../../../path/helper.path'
import { CompleteSummaryXmlGzProcessing } from '../../xml-gz/complete-summary.xml-gz.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'
import { GenerateSummaryGitProcessing } from '../../git/generate-summary.git.processing'
import { AddPhoneNumbersLrtProcessing } from '../../lrt/add-phone-numbers.lrt.processing'

export class AddLrtRoutesLrtSequenceProcessing extends LrtSequenceProcessing<
	[
		LrtFilesArrayLrtContextProcessing,
		ClientTrigramClientContextProcessing,
		PhoneNumbersLrtContextProcessing
	],
	null
> {
	public constructor(
		source: [
			LrtFilesArrayLrtContextProcessing,
			ClientTrigramClientContextProcessing,
			PhoneNumbersLrtContextProcessing
		],
		author: string,
		solution: string
	) {
		super()

		this.init({
			source: source,
			name: 'SBC-LRT-routes-adding sequence',
			additionalInfo: {
				author: author,
				clientTrigram: source[1].clientTrigram,
				lrtSolutionName: solution,
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<
			[
				LrtFilesArrayLrtContextProcessing,
				ClientTrigramClientContextProcessing,
				PhoneNumbersLrtContextProcessing
			]
		>
	): StreamWrapperSequenceProcessing<null> {
		return streamWrapper
			.parallel<
				[
					[
						LrtFilesArrayLrtContextProcessing,
						ClientTrigramClientContextProcessing
					],
					[
						LrtXmlObjectLrtContextProcessing,
						FilePathFsContextProcessing
					],
					PhoneNumbersLrtContextProcessing
				]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							LrtFilesArrayLrtContextProcessing,
							ClientTrigramClientContextProcessing,
							PhoneNumbersLrtContextProcessing
						]
					>
				) => {
					return streamWrapper.synchronize<
						[
							LrtFilesArrayLrtContextProcessing,
							ClientTrigramClientContextProcessing
						]
					>([
						new GetMiscProcessing(this, 0),
						new GetMiscProcessing(this, 1),
					])
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							LrtFilesArrayLrtContextProcessing,
							ClientTrigramClientContextProcessing,
							PhoneNumbersLrtContextProcessing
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
							new GetMiscProcessing(this, 0),
							new GetMiscProcessing(this, 1),
						])
						.pipe(
							new ReplaceClientTrigramLrtProcessing(
								this,
								HelperPath.join(
									process.env.SBC_LOCAL_LRT_FOLDER,
									'[$FILE_NAME]'
								)
							)
						)
						.synchronize<
							[
								XmlObjectXmlContextProcessing,
								LrtFileLrtContextProcessing
							]
						>([
							new OpenFileXmlGzProcessing(this),
							new PassMiscProcessing(this),
						])
						.synchronize([
							new CombineMiscProcessing<
								[
									XmlObjectXmlContextProcessing,
									LrtFileLrtContextProcessing
								],
								LrtXmlObjectLrtContextProcessing
							>(this),
							new CombineMiscProcessing<
								[
									XmlObjectXmlContextProcessing,
									LrtFileLrtContextProcessing
								],
								FilePathFsContextProcessing
							>(this),
						])
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							LrtFilesArrayLrtContextProcessing,
							ClientTrigramClientContextProcessing,
							PhoneNumbersLrtContextProcessing
						]
					>
				) => {
					return streamWrapper.pipe(new GetMiscProcessing(this, 2))
				},
			])
			.parallel<
				[
					[
						LrtFilesArrayLrtContextProcessing,
						ClientTrigramClientContextProcessing
					],
					FilePathFsContextProcessing,
					XmlObjectXmlContextProcessing
				]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								LrtFilesArrayLrtContextProcessing,
								ClientTrigramClientContextProcessing
							],
							[
								LrtXmlObjectLrtContextProcessing,
								FilePathFsContextProcessing
							],
							PhoneNumbersLrtContextProcessing
						]
					>
				) => {
					return streamWrapper.pipe(new GetMiscProcessing(this, 0))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								LrtFilesArrayLrtContextProcessing,
								ClientTrigramClientContextProcessing
							],
							[
								LrtXmlObjectLrtContextProcessing,
								FilePathFsContextProcessing
							],
							PhoneNumbersLrtContextProcessing
						]
					>
				) => {
					return streamWrapper
						.pipe(new GetMiscProcessing(this, 1))
						.pipe(new GetMiscProcessing(this, 1))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								LrtFilesArrayLrtContextProcessing,
								ClientTrigramClientContextProcessing
							],
							[
								LrtXmlObjectLrtContextProcessing,
								FilePathFsContextProcessing
							],
							PhoneNumbersLrtContextProcessing
						]
					>
				) => {
					return streamWrapper
						.parallel<
							[
								LrtXmlObjectLrtContextProcessing,
								PhoneNumbersLrtContextProcessing
							]
						>([
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										[
											LrtFilesArrayLrtContextProcessing,
											ClientTrigramClientContextProcessing
										],
										[
											LrtXmlObjectLrtContextProcessing,
											FilePathFsContextProcessing
										],
										PhoneNumbersLrtContextProcessing
									]
								>
							) => {
								return streamWrapper
									.pipe(new GetMiscProcessing(this, 1))
									.pipe(new GetMiscProcessing(this, 0))
							},
							(
								streamWrapper: StreamWrapperSequenceProcessing<
									[
										[
											LrtFilesArrayLrtContextProcessing,
											ClientTrigramClientContextProcessing
										],
										[
											LrtXmlObjectLrtContextProcessing,
											FilePathFsContextProcessing
										],
										PhoneNumbersLrtContextProcessing
									]
								>
							) => {
								return streamWrapper.pipe<PhoneNumbersLrtContextProcessing>(
									new GetMiscProcessing(this, 2)
								)
							},
						])
						.pipe(new AddPhoneNumbersLrtProcessing(this))
				},
			])
			.parallel<
				[
					[
						LrtFilesArrayLrtContextProcessing,
						ClientTrigramClientContextProcessing
					],
					null
				]
			>([
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								LrtFilesArrayLrtContextProcessing,
								ClientTrigramClientContextProcessing
							],
							FilePathFsContextProcessing,
							XmlObjectXmlContextProcessing
						]
					>
				) => {
					return streamWrapper.pipe(new GetMiscProcessing(this, 0))
				},
				(
					streamWrapper: StreamWrapperSequenceProcessing<
						[
							[
								LrtFilesArrayLrtContextProcessing,
								ClientTrigramClientContextProcessing
							],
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
						.pipe(new SaveFileXmlGzProcessing(this))
						.barrier()
				},
			])
			.pipe(new GetMiscProcessing(this, 0))
			.synchronize<
				[FilePathFsContextProcessing, FilePathFsContextProcessing]
			>([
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

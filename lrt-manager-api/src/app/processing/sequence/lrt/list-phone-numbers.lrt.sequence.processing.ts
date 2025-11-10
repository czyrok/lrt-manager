import { ClientTrigramClientContextProcessing } from '../../context/client/client-trigram.client.context.processing'
import { FilePathFsContextProcessing } from '../../context/fs/file-path.fs.context.processing'
import { PhoneNumbersTableLrtContextProcessing } from '../../context/lrt/phone-numbers-table.lrt.context.processing'
import { LrtSolutionNameLrtContextProcessing } from '../../context/lrt/lrt-solution-name.lrt.context.processing'
import { XmlObjectXmlContextProcessing } from '../../context/xml/xml-object.xml.context.processing'
import { AssembleForPhoneNumbersLrtProcessing } from '../../lrt/assemble-for-phone-numbers.lrt.processing'
import { CompleteFilePathLrtProcessing } from '../../lrt/complete-file-path.lrt.processing'
import { ReadLrtFolderLrtProcessing } from '../../lrt/read-lrt-folder.lrt.processing'
import { GetMiscProcessing } from '../../misc/get.misc.processing'
import { OpenFileXmlGzProcessing } from '../../xml-gz/open-file.xml-gz.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'

export class ListPhoneNumbersLrtSequenceProcessing extends LrtSequenceProcessing<
	null,
	PhoneNumbersTableLrtContextProcessing
> {
	public constructor() {
		super(true)

		this.init({
			source: null,
			name: 'Phone-numbers-listing sequence',
			additionalInfo: {
				author: 'SYSTEM',
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<null>
	): StreamWrapperSequenceProcessing<PhoneNumbersTableLrtContextProcessing> {
		return streamWrapper
			.pipe(
				new ReadLrtFolderLrtProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER
				)
			)
			.parallel<
				[
					XmlObjectXmlContextProcessing,
					ClientTrigramClientContextProcessing,
					LrtSolutionNameLrtContextProcessing
				]
			>([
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
						.pipe(new OpenFileXmlGzProcessing(this))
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
					return streamWrapper.pipe(new GetMiscProcessing(this, 1))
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
					return streamWrapper.pipe(new GetMiscProcessing(this, 2))
				},
			])
			.buffer()
			.pipe(new AssembleForPhoneNumbersLrtProcessing(this))
	}
}

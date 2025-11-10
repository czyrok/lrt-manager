import { LrtFilesTableLrtContextProcessing } from '../../context/lrt/lrt-files-table.lrt.context.processing'
import { AssembleForLrtFilesLrtProcessing } from '../../lrt/assemble-for-lrt-files.lrt.processing'
import { ReadLrtFolderLrtProcessing } from '../../lrt/read-lrt-folder.lrt.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'

export class ListLrtFilesLrtSequenceProcessing extends LrtSequenceProcessing<
	null,
	LrtFilesTableLrtContextProcessing
> {
	public constructor() {
		super(true)

		this.init({
			source: null,
			name: 'LRT-files-listing sequence',
			additionalInfo: {
				author: 'SYSTEM',
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<null>
	): StreamWrapperSequenceProcessing<LrtFilesTableLrtContextProcessing> {
		return streamWrapper
			.pipe(
				new ReadLrtFolderLrtProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER
				)
			)
			.buffer()
			.pipe(new AssembleForLrtFilesLrtProcessing(this))
	}
}

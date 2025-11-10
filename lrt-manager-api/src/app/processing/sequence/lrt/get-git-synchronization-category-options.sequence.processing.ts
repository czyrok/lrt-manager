import { CategoryOptionsSynchronizationContextProcessing } from '../../context/synchronization/category-options.synchronization.context.processing'
import { GetCommitsHistoryGitProcessing } from '../../git/get-commits-history.git.processing'
import { TransformForGitCategoryOptionsSynchronizationProcessing } from '../../synchronization/transform-for-git-category-options.synchronization.processing'
import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'

export class GetGitSynchronizationCategoryOptionsSequenceProcessing extends LrtSequenceProcessing<
	null,
	CategoryOptionsSynchronizationContextProcessing
> {
	public constructor() {
		super(true)

		this.init({
			source: null,
			name: 'Git-synchronization-category-options-listing sequence',
			additionalInfo: {
				author: 'SYSTEM',
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<null>
	): StreamWrapperSequenceProcessing<CategoryOptionsSynchronizationContextProcessing> {
		return streamWrapper
			.pipe(
				new GetCommitsHistoryGitProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER,
					process.env.LRT_FILES_GIT_REPO_SSH_KEY_FILE
				)
			)
			.pipe(
				new TransformForGitCategoryOptionsSynchronizationProcessing(
					this
				)
			)
	}
}

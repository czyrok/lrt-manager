import { HandlerProcessing } from '../handler/handler.processing'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { CategoryOptionsSynchronizationContextProcessing } from '../context/synchronization/category-options.synchronization.context.processing'
import { CommitsHistoryGitContextProcessing } from '../context/git/commits-history.git.context.processing'

export class TransformForGitCategoryOptionsSynchronizationProcessing extends Processing<
	CommitsHistoryGitContextProcessing,
	CategoryOptionsSynchronizationContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(
			sequence,
			'transform-for-git-category-options-synchronization',
			'Transforming commits history to get synchronization git category options'
		)
	}

	async process(
		sourceValue: CommitsHistoryGitContextProcessing,
		handler: HandlerProcessing<CategoryOptionsSynchronizationContextProcessing>
	): Promise<void> {
		const gitCategoryOptions: CategoryOptionsSynchronizationContextProcessing =
			{
				categoryOptions: [],
			}

		for (const commit of sourceValue.commitsHistory.slice(0, 15)) {
			gitCategoryOptions.categoryOptions.push({
				categoryOptionKey: commit.id,
				categoryOptionName: commit.message,
			})
		}

		handler.next(gitCategoryOptions)
		handler.complete()
	}
}

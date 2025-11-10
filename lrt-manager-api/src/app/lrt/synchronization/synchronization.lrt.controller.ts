import {
	Code400HttpError,
	Code500HttpError,
	Controller,
	EmitOnFail,
	EmitOnSuccess,
	MessageBody,
	OnMessage,
	SocketAuthObject,
} from 'ws-lib'
import {
	CategoriesListTypeSynchronizationLrt,
	categoriesListTypeSynchronizationLrtSchema,
} from './type/categories-list.type.synchronization.lrt'
import {
	CategoryTypeSynchronizationLrt,
	categoryTypeSynchronizationLrtSchema,
} from './type/category.type.synchronization.lrt'
import {
	SelectedCategoryTypeSynchronizationLrt,
	selectedCategoryTypeSynchronizationLrtSchema,
} from './type/selected-category.type.synchronization.lrt'
import { QueueLrtService } from '../queue/queue.lrt.service'
import { ResetFromGitCommitLrtSequenceProcessing } from '../../processing/sequence/lrt/reset-from-git-commit.lrt.sequence.processing'
import { TokenAzureAuth } from '../../auth/azure/token/token.azure.auth'
import { SynchronizeUsingSbcLrtSequenceProcessing } from '../../processing/sequence/lrt/synchronize-using-sbc.sbc.sequence.processing'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from '../../processing/sequence/token/id-only.token.sequence.processing'
import { SequencesCacheLrtService } from '../sequences-cache/sequences-cache.lrt.service'
import {
	CategoryOptionsSynchronizationContextProcessing,
	categoryOptionsSynchronizationContextProcessingSchema,
} from '../../processing/context/synchronization/category-options.synchronization.context.processing'
import { GetGitSynchronizationCategoryOptionsSequenceProcessing } from '../../processing/sequence/lrt/get-git-synchronization-category-options.sequence.processing'
import { SynchronizeUsingGitLrtSequenceProcessing } from '../../processing/sequence/lrt/synchronize-using-git.lrt.sequence.processing'
import { LrtSequenceProcessing } from '../../processing/sequence/lrt/lrt.sequence.processing'

@Controller()
export class SynchronizationLrtController {
	private _getGitCategoryOptionsSequence: GetGitSynchronizationCategoryOptionsSequenceProcessing =
		new GetGitSynchronizationCategoryOptionsSequenceProcessing()

	public constructor(
		private queueLrtService: QueueLrtService,
		private sequencesCacheLrtService: SequencesCacheLrtService
	) {}

	private get getGitCategoryOptionsSequence(): GetGitSynchronizationCategoryOptionsSequenceProcessing {
		return this._getGitCategoryOptionsSequence
	}

	@OnMessage({
		event: 'get-synchronization-categories',
	})
	@EmitOnSuccess({
		event: 'get-synchronization-categories',
		zodValidationSchema: categoriesListTypeSynchronizationLrtSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-synchronization-categories',
	})
	public getSynchronizationCategories(): CategoriesListTypeSynchronizationLrt {
		return {
			categoriesList: ['git', 'sbc1'],
		}
	}

	@OnMessage({
		event: 'get-synchronization-category-options',
	})
	@EmitOnSuccess({
		event: 'get-synchronization-category-options',
		zodValidationSchema:
			categoryOptionsSynchronizationContextProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-synchronization-category-options',
	})
	public async getSynchronizationCategoryOptions(
		@MessageBody({
			zodValidationSchema: categoryTypeSynchronizationLrtSchema,
		})
		category: CategoryTypeSynchronizationLrt
	): Promise<CategoryOptionsSynchronizationContextProcessing> {
		if (category.category === 'git') {
			return await this.sequencesCacheLrtService.cacheHandler.get(
				this.getGitCategoryOptionsSequence
			)
		}

		return {
			categoryOptions: [],
		}
	}

	@OnMessage({
		event: 'execute-synchronization',
	})
	@EmitOnSuccess({
		event: 'execute-synchronization',
		zodValidationSchema: idOnlyTokenSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'execute-synchronization',
	})
	public async executeSynchronization(
		@MessageBody({
			zodValidationSchema: selectedCategoryTypeSynchronizationLrtSchema,
		})
		selectedCategory: SelectedCategoryTypeSynchronizationLrt,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): Promise<IdOnlyTokenSequenceProcessing> {
		switch (selectedCategory.selectedCategory) {
			case 'git':
				const gitCategoryOptions: CategoryOptionsSynchronizationContextProcessing =
					await this.sequencesCacheLrtService.cacheHandler.get(
						this.getGitCategoryOptionsSequence
					)

				if (!selectedCategory.selectedCategoryOption)
					throw new Code400HttpError('Category option not provided')

				const commitExist: boolean =
					gitCategoryOptions.categoryOptions.find(
						(categoryOption) =>
							categoryOption.categoryOptionKey ===
							selectedCategory.selectedCategoryOption
								?.categoryOptionKey
					)
						? true
						: false

				if (!commitExist)
					throw new Code400HttpError(
						"Invalid category option key, git commit with this key doesn't exist"
					)

				const lastCommitId: string | undefined =
					gitCategoryOptions.categoryOptions.at(0)?.categoryOptionKey

				if (!lastCommitId)
					throw new Code500HttpError(
						"Repository doesn't have commits"
					)

				let gitSequence: LrtSequenceProcessing

				if (
					lastCommitId !==
					selectedCategory.selectedCategoryOption.categoryOptionKey
				) {
					const commitIdsRange: string = `${
						selectedCategory.selectedCategoryOption
							.categoryOptionKey
					}..${
						gitCategoryOptions.categoryOptions.at(0)
							?.categoryOptionKey
					}`

					gitSequence = new ResetFromGitCommitLrtSequenceProcessing(
						userProfile.name,
						commitIdsRange
					)
				} else {
					gitSequence = new SynchronizeUsingGitLrtSequenceProcessing(
						userProfile.name
					)
				}

				this.queueLrtService.queue.push(gitSequence)

				return {
					tokenId: gitSequence.state.token.tokenId,
				}
			case 'sbc1':
				const SynchronizeUsingSbcSequence: SynchronizeUsingSbcLrtSequenceProcessing =
					new SynchronizeUsingSbcLrtSequenceProcessing(
						userProfile.name
					)

				this.queueLrtService.queue.push(SynchronizeUsingSbcSequence)

				return {
					tokenId: SynchronizeUsingSbcSequence.state.token.tokenId,
				}
		}
	}
}

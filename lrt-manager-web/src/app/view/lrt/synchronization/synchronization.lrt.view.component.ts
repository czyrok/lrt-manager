import { Component, OnDestroy, OnInit, inject } from '@angular/core'
import {
	FormBuilder,
	FormControl,
	UntypedFormGroup,
	Validators,
} from '@angular/forms'
import { Router } from '@angular/router'
import { Observable, Subject, first, switchMap } from 'rxjs'
import { z } from 'zod'
import {
	CategoriesListTypeSynchronizationLrt,
	categoriesListTypeSynchronizationLrtSchema,
} from 'src/app/lrt/synchronization/type/categories-list.type.synchronization.lrt'
import {
	CategoryTypeSynchronizationLrt,
	categoryTypeSynchronizationLrtSchema,
} from 'src/app/lrt/synchronization/type/category.type.synchronization.lrt'
import {
	CategoryOptionsSynchronizationContextProcessing,
	categoryOptionsSynchronizationContextProcessingSchema,
} from 'src/app/processing/context/synchronization/category-options.synchronization.context.processing'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from 'src/app/processing/sequence/token/id-only.token.sequence.processing'
import { SelectedCategoryTypeSynchronizationLrt } from 'src/app/lrt/synchronization/type/selected-category.type.synchronization.lrt'

@Component({
	selector: 'app-view-lrt-synchronization',
	templateUrl: './synchronization.lrt.view.component.html',
	styleUrls: ['./synchronization.lrt.view.component.scss'],
})
export class SynchronizationLrtViewComponent implements OnInit, OnDestroy {
	router: Router = inject(Router)
	formBuilder: FormBuilder = inject(FormBuilder)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	categoryControlSynchronizationForm: FormControl = new FormControl(null, [
		Validators.required,
	])
	categoryOptionControlSynchronizationForm: FormControl = new FormControl(
		null,
		[Validators.required]
	)
	synchronizationForm: UntypedFormGroup = this.formBuilder.group({
		category: this.categoryControlSynchronizationForm,
		categoryOption: this.categoryOptionControlSynchronizationForm,
	})

	lrtSynchronizationSocketLinkObservable: Observable<SocketLink> =
		this.socketIoSharedService.getSocketLink('/lrt/synchronization')

	categoriesLrtObservable: Observable<CategoriesListTypeSynchronizationLrt> =
		this.lrtSynchronizationSocketLinkObservable.pipe(
			switchMap((link: SocketLink) => {
				return link.receive<CategoriesListTypeSynchronizationLrt>({
					event: 'get-synchronization-categories',
					destroyObservable: this.destroyObservable,
					disconnectWhenDestruction: true,
					zodValidationSchema:
						categoriesListTypeSynchronizationLrtSchema,
					autoEmit: true,
				})
			}),
			first()
		)

	categoriesOptions: Array<[string, string]> = new Array()
	selectedCategoryKey: string = ''

	synchronizationCategoryOptionsOptions: Array<[string, string]> = new Array()
	selectedSynchronizationCategoryOptionKey: string = ''

	isConfirmed: boolean = false

	ngOnInit(): void {
		this.categoriesLrtObservable.subscribe(
			(categoriesList: CategoriesListTypeSynchronizationLrt) => {
				this.categoriesOptions.splice(0, this.categoriesOptions.length)

				for (const category of categoriesList.categoriesList) {
					this.categoriesOptions.push([category, category])
				}
			}
		)
	}

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}

	onCategoryChoiceEvent(selectedCategory: string): void {
		this.selectedCategoryKey = selectedCategory

		this.synchronizationCategoryOptionsOptions.splice(
			0,
			this.synchronizationCategoryOptionsOptions.length
		)

		if (!selectedCategory) return

		this.lrtSynchronizationSocketLinkObservable
			.pipe(
				switchMap((link: SocketLink) => {
					const category: CategoryTypeSynchronizationLrt = {
						category: selectedCategory,
					}

					return link.receive<CategoryOptionsSynchronizationContextProcessing>(
						{
							event: 'get-synchronization-category-options',
							destroyObservable: this.destroyObservable,
							disconnectWhenDestruction: true,
							zodValidationSchema:
								categoryOptionsSynchronizationContextProcessingSchema,
							autoEmit: true,
							autoEmitValue: category,
						}
					)
				}),
				first()
			)
			.subscribe(
				(
					categoryOptions: CategoryOptionsSynchronizationContextProcessing
				) => {
					for (const categoryOption of categoryOptions.categoryOptions) {
						this.synchronizationCategoryOptionsOptions.push([
							categoryOption.categoryOptionKey,
							categoryOption.categoryOptionName,
						])
					}
				}
			)
	}

	onConfirmEvent(): void {
		if (this.synchronizationForm.valid) {
			if (this.isConfirmed) return

			this.isConfirmed = true

			const selectedCategory: SelectedCategoryTypeSynchronizationLrt = {
				selectedCategory: this.categoryControlSynchronizationForm.value,
				selectedCategoryOption: this
					.categoryOptionControlSynchronizationForm.value
					? {
							categoryOptionKey:
								this.categoryOptionControlSynchronizationForm
									.value,
					  }
					: undefined,
			}

			this.lrtSynchronizationSocketLinkObservable
				.pipe(
					switchMap((link: SocketLink) => {
						return link.receive<IdOnlyTokenSequenceProcessing>({
							event: 'execute-synchronization',
							destroyObservable: this.destroyObservable,
							disconnectWhenDestruction: true,
							zodValidationSchema:
								idOnlyTokenSequenceProcessingSchema,
							autoEmit: true,
							autoEmitValue: selectedCategory,
						})
					}),
					first()
				)
				.subscribe((sequenceToken: IdOnlyTokenSequenceProcessing) => {
					this.router.navigate([
						'/',
						'lrt',
						'processings',
						sequenceToken.tokenId,
						'status',
					])
				})
		}
	}
}

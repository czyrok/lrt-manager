import { Component, OnDestroy, OnInit, inject } from '@angular/core'
import {
	FormBuilder,
	FormControl,
	UntypedFormGroup,
	Validators,
} from '@angular/forms'
import { Router } from '@angular/router'
import { Observable, Subject, first, switchMap, tap } from 'rxjs'
import {
	LrtSolutionsArrayTypeLrt,
	lrtSolutionsArrayTypeLrtSchema,
} from 'src/app/lrt/type/lrt-solutions-array.type.lrt'
import {
	LrtFilesArrayWithoutRegExpLrtContextProcessing,
	lrtFilesArrayWithoutRegExpLrtContextProcessingSchema,
} from 'src/app/processing/context/lrt/lrt-files-array-without-reg-exp.lrt.context.processing'
import { LrtSolutionNameLrtContextProcessing } from 'src/app/processing/context/lrt/lrt-solution-name.lrt.context.processing'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-files-add-info',
	templateUrl: './info.add.files.lrt.view.component.html',
	styleUrls: ['./info.add.files.lrt.view.component.scss'],
})
export class InfoAddFilesLrtViewComponent implements OnInit, OnDestroy {
	router: Router = inject(Router)
	formBuilder: FormBuilder = inject(FormBuilder)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	clientTrigramControlInfoForm: FormControl = new FormControl(null, [
		Validators.required,
	])
	lrtSolutionNameControlInfoForm: FormControl = new FormControl(null, [
		Validators.required,
	])
	lrtFileControlInfoForm: FormControl = new FormControl(null, [
		Validators.required,
	])
	infoForm: UntypedFormGroup = this.formBuilder.group({
		clientTrigram: this.clientTrigramControlInfoForm,
		lrtSolutionName: this.lrtSolutionNameControlInfoForm,
		lrtFile: this.lrtFileControlInfoForm,
	})

	lrtSocketLinkObservable: Observable<SocketLink> =
		this.socketIoSharedService.getSocketLink('/lrt')

	lrtSolutionsArrayObservable: Observable<LrtSolutionsArrayTypeLrt> =
		this.lrtSocketLinkObservable.pipe(
			switchMap((link: SocketLink) => {
				return link.receive<LrtSolutionsArrayTypeLrt>({
					event: 'get-lrt-solutions',
					destroyObservable: this.destroyObservable,
					disconnectWhenDestruction: true,
					zodValidationSchema: lrtSolutionsArrayTypeLrtSchema,
					autoEmit: true,
				})
			})
		)

	lrtSolutionsArrayOptions: Array<[string, string]> = new Array()
	selectedLrtSolutionKey: string = ''

	lrtFilesSocketLinkObservable: Observable<SocketLink> =
		this.socketIoSharedService.getSocketLink('/lrt/files')

	lrtFilesArrayOptions: Array<[string, string]> = new Array()
	selectedLrtFileKey: string = ''

	ngOnInit(): void {
		this.lrtSolutionsArrayObservable.subscribe(
			(lrtSolutionsArray: LrtSolutionsArrayTypeLrt) => {
				this.lrtSolutionsArrayOptions.splice(
					0,
					this.lrtSolutionsArrayOptions.length
				)

				for (const lrtSolution of lrtSolutionsArray.lrtSolutionsArray) {
					this.lrtSolutionsArrayOptions.push([
						lrtSolution,
						lrtSolution,
					])
				}
			}
		)
	}

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}

	onSolutionChoiceEvent(selectedSolutionName: string): void {
		this.selectedLrtSolutionKey = selectedSolutionName

		this.lrtFilesArrayOptions.splice(0, this.lrtFilesArrayOptions.length)

		if (!selectedSolutionName) return

		this.lrtFilesSocketLinkObservable
			.pipe(
				switchMap((link: SocketLink) => {
					const solutionName: LrtSolutionNameLrtContextProcessing = {
						lrtSolutionName: selectedSolutionName,
					}

					return link.receive<LrtFilesArrayWithoutRegExpLrtContextProcessing>(
						{
							event: 'get-lrt-file-templates',
							destroyObservable: this.destroyObservable,
							disconnectWhenDestruction: true,
							zodValidationSchema:
								lrtFilesArrayWithoutRegExpLrtContextProcessingSchema,
							autoEmit: true,
							autoEmitValue: solutionName,
						}
					)
				}),
				first()
			)
			.subscribe(
				(
					lrtFilesArray: LrtFilesArrayWithoutRegExpLrtContextProcessing
				) => {
					for (const lrtFile of lrtFilesArray.lrtFilesArray) {
						this.lrtFilesArrayOptions.push([
							lrtFile.filePath,
							lrtFile.filePath,
						])
					}
				}
			)
	}

	onLrtFileChoiceEvent(selectedLrtFile: string): void {
		this.selectedLrtFileKey = selectedLrtFile
	}

	onSubmitEvent(): void {
		if (this.infoForm.valid) {
			this.router.navigate(['/', 'lrt', 'files', 'add', 'content'], {
				queryParams: {
					clientTrigram: this.clientTrigramControlInfoForm.value,
					lrtFile: this.lrtFileControlInfoForm.value,
				},
			})
		}
	}
}

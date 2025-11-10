import { Component, OnDestroy, OnInit, inject } from '@angular/core'
import {
	FormBuilder,
	FormControl,
	UntypedFormGroup,
	Validators,
} from '@angular/forms'
import { Router } from '@angular/router'
import { Observable, Subject, switchMap } from 'rxjs'
import {
	LrtSolutionsArrayTypeLrt,
	lrtSolutionsArrayTypeLrtSchema,
} from 'src/app/lrt/type/lrt-solutions-array.type.lrt'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-phone-numbers-add-info',
	templateUrl: './info.add.phone-numbers.lrt.view.component.html',
	styleUrls: ['./info.add.phone-numbers.lrt.view.component.scss'],
})
export class InfoAddPhoneNumbersLrtViewComponent implements OnInit, OnDestroy {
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
	infoForm: UntypedFormGroup = this.formBuilder.group({
		clientTrigram: this.clientTrigramControlInfoForm,
		lrtSolutionName: this.lrtSolutionNameControlInfoForm,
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
	}

	onSubmitEvent(): void {
		if (this.infoForm.valid) {
			this.router.navigate(
				['/', 'lrt', 'phone-numbers', 'add', 'content'],
				{
					queryParams: {
						clientTrigram: this.clientTrigramControlInfoForm.value,
						lrtSolutionName:
							this.lrtSolutionNameControlInfoForm.value,
					},
				}
			)
		}
	}
}

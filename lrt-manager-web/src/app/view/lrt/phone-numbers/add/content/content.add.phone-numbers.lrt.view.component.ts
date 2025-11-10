import { Component, inject } from '@angular/core'
import {
	FormBuilder,
	FormControl,
	UntypedFormGroup,
	Validators,
} from '@angular/forms'
import { ActivatedRoute, ParamMap, Router } from '@angular/router'
import { Observable, Subject, combineLatest, first, map, switchMap } from 'rxjs'
import { ClientTrigramClientContextProcessing } from 'src/app/processing/context/client/client-trigram.client.context.processing'
import { LrtSolutionNameLrtContextProcessing } from 'src/app/processing/context/lrt/lrt-solution-name.lrt.context.processing'
import { PhoneNumbersDefinitionLrtContextProcessing } from 'src/app/processing/context/lrt/phone-numbers-definition.lrt.context.processing'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from 'src/app/processing/sequence/token/id-only.token.sequence.processing'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-phone-numbers-add-content',
	templateUrl: './content.add.phone-numbers.lrt.view.component.html',
	styleUrls: ['./content.add.phone-numbers.lrt.view.component.scss'],
})
export class ContentAddPhoneNumbersLrtViewComponent {
	router: Router = inject(Router)
	activatedRoute: ActivatedRoute = inject(ActivatedRoute)
	formBuilder: FormBuilder = inject(FormBuilder)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	clientTrigramObservable: Observable<ClientTrigramClientContextProcessing> =
		this.activatedRoute.queryParamMap.pipe(
			map((queryParamMap: ParamMap) => {
				// TODO: à changer
				if (!queryParamMap.has('clientTrigram'))
					throw new Error(
						'"clientTrigram" query param doesn\'t exist'
					)

				return {
					clientTrigram: queryParamMap.get('clientTrigram') ?? '',
				}
			})
		)
	lrtSolutionNameObservable: Observable<LrtSolutionNameLrtContextProcessing> =
		this.activatedRoute.queryParamMap.pipe(
			map((queryParamMap: ParamMap) => {
				// TODO: à changer
				if (!queryParamMap.has('lrtSolutionName'))
					throw new Error(
						'"lrtSolutionName" query param doesn\'t exist'
					)

				return {
					lrtSolutionName: queryParamMap.get('lrtSolutionName') ?? '',
				}
			})
		)

	firstPhoneNumberControlGeneratorForm: FormControl = new FormControl(null, [
		Validators.required,
		Validators.pattern(/^\d{10}$/i),
	])
	repetitionsCountControlGeneratorForm: FormControl = new FormControl(null, [
		Validators.required,
		Validators.min(1),
	])
	phoneNumbersGeneratorForm: UntypedFormGroup = this.formBuilder.group({
		firstPhoneNumber: this.firstPhoneNumberControlGeneratorForm,
		repetitionsCount: this.repetitionsCountControlGeneratorForm,
	})

	phoneNumbersInputControlInputForm: FormControl = new FormControl(null, [
		Validators.required,
		Validators.pattern(/^\d{10}(;(\d{10}))*$/i),
	])
	InputForm: UntypedFormGroup = this.formBuilder.group({
		phoneNumbersInput: this.phoneNumbersInputControlInputForm,
	})

	phoneNumbersInputSeparator: string = ';'
	areAdded: boolean = false

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}

	getPhoneNumbersOfInput(): Array<string> {
		const phoneNumbersInput: string =
			this.phoneNumbersInputControlInputForm.value

		return phoneNumbersInput.split(this.phoneNumbersInputSeparator)
	}

	generatePhoneNumbersInput(
		firstValue: string,
		valuesCount: number,
		currentInput?: string
	): string {
		const phoneNumberRegex: RegExp = /^\d{10}$/i
		const phoneNumbers: Array<string> = new Array()

		for (
			let phoneNumberIndex = 0;
			phoneNumberIndex < valuesCount;
			phoneNumberIndex++
		) {
			const phoneNumber: number = parseInt(firstValue) + phoneNumberIndex

			if (
				firstValue.at(0) === '0' &&
				!phoneNumberRegex.test(phoneNumber.toString())
			) {
				phoneNumbers.push('0' + phoneNumber)
			} else {
				phoneNumbers.push(phoneNumber.toString())
			}
		}

		if (!currentInput) {
			return phoneNumbers.join(this.phoneNumbersInputSeparator)
		} else {
			return `${currentInput}${
				this.phoneNumbersInputSeparator
			}${phoneNumbers.join(this.phoneNumbersInputSeparator)}`
		}
	}

	onGeneratorEvent(): void {
		if (this.phoneNumbersGeneratorForm.valid) {
			const phoneNumbersInput: string = this.generatePhoneNumbersInput(
				this.firstPhoneNumberControlGeneratorForm.value,
				this.repetitionsCountControlGeneratorForm.value,
				this.phoneNumbersInputControlInputForm.value
			)

			this.phoneNumbersInputControlInputForm.setValue(phoneNumbersInput)
		}
	}

	onAddEvent(): void {
		if (this.InputForm.valid) {
			if (this.areAdded) return

			this.areAdded = true

			combineLatest([
				this.clientTrigramObservable,
				this.lrtSolutionNameObservable,
			]).subscribe(
				([clientTrigram, lrtSolutionName]: [
					ClientTrigramClientContextProcessing,
					LrtSolutionNameLrtContextProcessing
				]) => {
					const phoneNumbersDefinition: PhoneNumbersDefinitionLrtContextProcessing =
						{
							clientTrigram: clientTrigram.clientTrigram,
							lrtSolutionName: lrtSolutionName.lrtSolutionName,
							phoneNumbers: this.getPhoneNumbersOfInput(),
						}

					const lrtPhoneNumbersSocketLinkObservable: Observable<SocketLink> =
						this.socketIoSharedService.getSocketLink(
							'/lrt/phone-numbers'
						)

					lrtPhoneNumbersSocketLinkObservable
						.pipe(
							switchMap((link: SocketLink) => {
								return link.receive<IdOnlyTokenSequenceProcessing>(
									{
										event: 'add-phone-numbers',
										destroyObservable:
											this.destroyObservable,
										disconnectWhenDestruction: true,
										zodValidationSchema:
											idOnlyTokenSequenceProcessingSchema,
										autoEmit: true,
										autoEmitValue: phoneNumbersDefinition,
									}
								)
							}),
							first()
						)
						.subscribe(
							(sequenceToken: IdOnlyTokenSequenceProcessing) => {
								this.router.navigate([
									'/',
									'lrt',
									'processings',
									sequenceToken.tokenId,
									'status',
								])
							}
						)
				}
			)
		}
	}
}

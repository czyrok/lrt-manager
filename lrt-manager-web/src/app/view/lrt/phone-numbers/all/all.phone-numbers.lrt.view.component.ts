import { Component, OnDestroy, inject } from '@angular/core'
import { Router } from '@angular/router'
import { Observable, Subject, first, switchMap } from 'rxjs'
import { z } from 'zod'
import { LrtFileWithoutRegExpLrtContextProcessing } from 'src/app/processing/context/lrt/lrt-file-without-regexp.lrt.context.processing'
import {
	PhoneNumberLineLrtContextProcessing,
	phoneNumberLineLrtContextProcessingSchema,
} from 'src/app/processing/context/lrt/phone-number-line.lrt.context.processing'
import {
	PhoneNumbersTableLrtContextProcessing,
	phoneNumbersTableLrtContextProcessingSchema,
} from 'src/app/processing/context/lrt/phone-numbers-table.lrt.context.processing'
import { PhoneNumbersLrtContextProcessing } from 'src/app/processing/context/lrt/phone-numbers.lrt.context.processing'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from 'src/app/processing/sequence/token/id-only.token.sequence.processing'
import { LineChildTableLayoutSharedDirective } from 'src/app/shared/layout/table/child/line/line.child.table.layout.shared.directive'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-phone-numbers-all',
	templateUrl: './all.phone-numbers.lrt.view.component.html',
	styleUrls: ['./all.phone-numbers.lrt.view.component.scss'],
})
export class AllPhoneNumbersLrtViewComponent implements OnDestroy {
	router: Router = inject(Router)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	lrtPhoneNumbersSocketLinkObservable: Observable<SocketLink> =
		this.socketIoSharedService.getSocketLink('/lrt/phone-numbers')

	phoneNumbersTableObservable: Observable<PhoneNumbersTableLrtContextProcessing> =
		this.lrtPhoneNumbersSocketLinkObservable.pipe(
			switchMap((link: SocketLink) => {
				return link.receive<PhoneNumbersTableLrtContextProcessing>({
					event: 'get-phone-numbers',
					destroyObservable: this.destroyObservable,
					disconnectWhenDestruction: true,
					zodValidationSchema:
						phoneNumbersTableLrtContextProcessingSchema,
					autoEmit: true,
				})
			})
		)

	arePhoneNumbersDeleted: boolean = false

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}

	onDeleteEvent(
		selectedLines: Array<LineChildTableLayoutSharedDirective>
	): void {
		const phoneNumbersLines: Array<PhoneNumberLineLrtContextProcessing> =
			new Array()

		for (const selectedLine of selectedLines) {
			const selectedLineValueParsed: z.SafeParseReturnType<
				PhoneNumberLineLrtContextProcessing,
				PhoneNumberLineLrtContextProcessing
			> = phoneNumberLineLrtContextProcessingSchema.safeParse(
				selectedLine.value
			)

			if (!selectedLineValueParsed.success) continue

			phoneNumbersLines.push(selectedLineValueParsed.data)
		}

		this.deleteFiles(phoneNumbersLines)
	}

	deleteFiles(
		phoneNumbersLines: Array<PhoneNumberLineLrtContextProcessing>
	): void {
		if (this.arePhoneNumbersDeleted) return

		this.arePhoneNumbersDeleted = true

		const phoneNumbersToEmit: PhoneNumbersLrtContextProcessing = {
			phoneNumbers: ['0783395056', '0783395057'],
		}

		this.lrtPhoneNumbersSocketLinkObservable
			.pipe(
				switchMap((link: SocketLink) => {
					return link.receive<IdOnlyTokenSequenceProcessing>({
						event: 'remove-phone-numbers',
						destroyObservable: this.destroyObservable,
						disconnectWhenDestruction: true,
						zodValidationSchema:
							idOnlyTokenSequenceProcessingSchema,
						autoEmit: true,
						autoEmitValue: phoneNumbersToEmit,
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

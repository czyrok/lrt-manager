import { Component, OnDestroy, inject } from '@angular/core'
import { Router } from '@angular/router'
import { Observable, Subject, first, switchMap } from 'rxjs'
import { z } from 'zod'
import {
	LrtFileWithoutRegExpLrtContextProcessing,
	lrtFileWithoutRegExpLrtContextProcessingSchema,
} from 'src/app/processing/context/lrt/lrt-file-without-regexp.lrt.context.processing'
import { LrtFilesArrayWithoutRegExpLrtContextProcessing } from 'src/app/processing/context/lrt/lrt-files-array-without-reg-exp.lrt.context.processing'
import {
	LrtFilesTableLrtContextProcessing,
	lrtFilesTableLrtContextProcessingSchema,
} from 'src/app/processing/context/lrt/lrt-files-table.lrt.context.processing'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from 'src/app/processing/sequence/token/id-only.token.sequence.processing'
import { LineChildTableLayoutSharedDirective } from 'src/app/shared/layout/table/child/line/line.child.table.layout.shared.directive'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-files-all',
	templateUrl: './all.files.lrt.view.component.html',
	styleUrls: ['./all.files.lrt.view.component.scss'],
})
export class AllFilesLrtViewComponent implements OnDestroy {
	router: Router = inject(Router)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	lrtFilesLinkObservable: Observable<SocketLink> =
		this.socketIoSharedService.getSocketLink('/lrt/files')

	lrtFilesTableObservable: Observable<LrtFilesTableLrtContextProcessing> =
		this.lrtFilesLinkObservable.pipe(
			switchMap((link: SocketLink) => {
				return link.receive<LrtFilesTableLrtContextProcessing>({
					event: 'get-lrt-files',
					destroyObservable: this.destroyObservable,
					disconnectWhenDestruction: true,
					zodValidationSchema:
						lrtFilesTableLrtContextProcessingSchema,
					autoEmit: true,
				})
			})
		)

	areFilesDeleted: boolean = false

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}

	onDeleteEvent(
		selectedLines: Array<LineChildTableLayoutSharedDirective>
	): void {
		const lrtFiles: Array<LrtFileWithoutRegExpLrtContextProcessing> =
			new Array()

		for (const selectedLine of selectedLines) {
			const selectedLineValueParsed: z.SafeParseReturnType<
				LrtFileWithoutRegExpLrtContextProcessing,
				LrtFileWithoutRegExpLrtContextProcessing
			> = lrtFileWithoutRegExpLrtContextProcessingSchema.safeParse(
				selectedLine.value
			)

			if (!selectedLineValueParsed.success) continue

			lrtFiles.push(selectedLineValueParsed.data)
		}

		this.deleteFiles(lrtFiles)
	}

	deleteFiles(
		lrtFiles: Array<LrtFileWithoutRegExpLrtContextProcessing>
	): void {
		if (this.areFilesDeleted) return

		this.areFilesDeleted = true

		const lrtFilesArray: LrtFilesArrayWithoutRegExpLrtContextProcessing = {
			lrtFilesArray: lrtFiles,
		}

		this.lrtFilesLinkObservable
			.pipe(
				switchMap((link: SocketLink) => {
					return link.receive<IdOnlyTokenSequenceProcessing>({
						event: 'remove-lrt-files',
						destroyObservable: this.destroyObservable,
						disconnectWhenDestruction: true,
						zodValidationSchema:
							idOnlyTokenSequenceProcessingSchema,
						autoEmit: true,
						autoEmitValue: lrtFilesArray,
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

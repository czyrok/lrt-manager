import { Component, OnDestroy, OnInit, inject } from '@angular/core'
import { ActivatedRoute, ParamMap, Router } from '@angular/router'
import { Observable, Subject, first, map, switchMap } from 'rxjs'
import { SummaryGitContextProcessing } from 'src/app/processing/context/git/summary.git.context.processing'
import {
	StateLrtSequenceProcessing,
	stateLrtSequenceProcessingSchema,
} from 'src/app/processing/sequence/lrt/state/state.lrt.sequence.processing'
import { IdOnlyTokenSequenceProcessing } from 'src/app/processing/sequence/token/id-only.token.sequence.processing'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-processings-confirmation',
	templateUrl: './confirmation.processings.lrt.view.component.html',
	styleUrls: ['./confirmation.processings.lrt.view.component.scss'],
})
export class ConfirmationProcessingsLrtViewComponent
	implements OnInit, OnDestroy
{
	router: Router = inject(Router)
	activatedRoute: ActivatedRoute = inject(ActivatedRoute)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	lrtProcessingsOnesocketLinkObservable!: Observable<SocketLink>
	summaryGitObservable!: Observable<SummaryGitContextProcessing>
	sequenceTokenObservable: Observable<IdOnlyTokenSequenceProcessing> =
		this.activatedRoute.paramMap.pipe(
			map((paramMap: ParamMap) => {
				// TODO: à changer
				if (!paramMap.has('sequence_id'))
					throw new Error('"sequence_id" param doesn\'t exist')

				return {
					tokenId: paramMap.get('sequence_id') ?? '',
				}
			})
		)

	isConfirmed: boolean = false

	ngOnInit(): void {
		this.sequenceTokenObservable.subscribe(
			(sequenceToken: IdOnlyTokenSequenceProcessing) => {
				this.lrtProcessingsOnesocketLinkObservable =
					this.socketIoSharedService.getSocketLink(
						`/lrt/processings/${sequenceToken.tokenId}`
					)

				this.summaryGitObservable =
					this.lrtProcessingsOnesocketLinkObservable.pipe(
						switchMap((link: SocketLink) => {
							return link.receive<StateLrtSequenceProcessing>({
								event: 'get-sequence-state',
								destroyObservable: this.destroyObservable,
								disconnectWhenDestruction: true,
								zodValidationSchema:
									stateLrtSequenceProcessingSchema,
								autoEmit: true,
							})
						}),
						first(),
						map((state: StateLrtSequenceProcessing) => {
							for (const processingState of state.processingStatesList) {
								// Token identity defined in the processing file
								if (
									processingState.token.tokenIdentity !==
									'complete-summary-xml-gz'
								)
									continue

								return processingState.data
							}

							throw new Error(
								'Processing with the "complete-summary-xml-gz" token id doesn\'t exist in the processings list'
							)
						})
					)
			}
		)
	}

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}

	onConfirmEvent(): void {
		if (this.isConfirmed) return

		this.isConfirmed = true

		this.sequenceTokenObservable.subscribe(
			(sequenceToken: IdOnlyTokenSequenceProcessing) => {
				this.lrtProcessingsOnesocketLinkObservable
					.pipe(
						switchMap((link: SocketLink) => {
							return link.receive<StateLrtSequenceProcessing>({
								event: 'confirm-sequence',
								destroyObservable: this.destroyObservable,
								disconnectWhenDestruction: true,
								autoEmit: true,
							})
						}),
						first()
					)
					.subscribe(() => {
						this.router.navigate([
							'/',
							'lrt',
							'processings',
							sequenceToken.tokenId,
							'status',
						])
					})
			}
		)
	}
}

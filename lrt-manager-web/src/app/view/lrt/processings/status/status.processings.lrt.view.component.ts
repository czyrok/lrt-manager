import { Component, OnInit, inject } from '@angular/core'
import { ActivatedRoute, ParamMap, Router } from '@angular/router'
import { Observable, Subject, map, switchMap } from 'rxjs'
import {
	StateLrtSequenceProcessing,
	stateLrtSequenceProcessingSchema,
} from 'src/app/processing/sequence/lrt/state/state.lrt.sequence.processing'
import { StageSequenceProcessing } from 'src/app/processing/sequence/stage/stage.sequence.processing'
import { IdOnlyTokenSequenceProcessing } from 'src/app/processing/sequence/token/id-only.token.sequence.processing'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-processings-status',
	templateUrl: './status.processings.lrt.view.component.html',
	styleUrls: ['./status.processings.lrt.view.component.scss'],
})
export class StatusProcessingsLrtViewComponent implements OnInit {
	router: Router = inject(Router)
	activatedRoute: ActivatedRoute = inject(ActivatedRoute)
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	socketLinkObservable!: Observable<SocketLink>
	stateObservable!: Observable<StateLrtSequenceProcessing>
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

	ngOnInit(): void {
		this.sequenceTokenObservable.subscribe(
			(sequenceToken: IdOnlyTokenSequenceProcessing) => {
				this.socketLinkObservable =
					this.socketIoSharedService.getSocketLink(
						`/lrt/processings/${sequenceToken.tokenId}`
					)

				this.stateObservable = this.socketLinkObservable.pipe(
					switchMap((link: SocketLink) => {
						return link.receive<StateLrtSequenceProcessing>({
							event: 'get-sequence-state',
							destroyObservable: this.destroyObservable,
							disconnectWhenDestruction: true,
							zodValidationSchema:
								stateLrtSequenceProcessingSchema,
							autoEmit: true,
						})
					})
				)

				this.stateObservable.subscribe(
					(state: StateLrtSequenceProcessing) => {
						if (
							state.stage ===
							StageSequenceProcessing.AWAITING_ACTION
						)
							this.router.navigate([
								'/',
								'lrt',
								'processings',
								sequenceToken.tokenId,
								'confirmation',
							])

						if (state.stage === StageSequenceProcessing.FINISHED)
							this.router.navigate(['/', 'lrt', 'processings'])
					}
				)
			}
		)
	}

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}
}

import { Component, inject } from '@angular/core'
import { RxStrategyProvider } from '@rx-angular/cdk/render-strategies'
import { Observable, Subject, switchMap } from 'rxjs'
import {
	StatesListLrtSequenceProcessing,
	statesListLrtSequenceProcessingSchema,
} from 'src/app/processing/sequence/lrt/state/states-list.state.sequence.processing'
import { SocketIoSharedService } from 'src/app/shared/socket-io/socket-io.shared.service'
import { SocketLink } from 'src/app/socket-link/socket-link'

@Component({
	selector: 'app-view-lrt-processings-all',
	templateUrl: './all.processings.lrt.view.component.html',
	styleUrls: ['./all.processings.lrt.view.component.scss'],
})
export class AllProcessingsLrtViewComponent {
	socketIoSharedService: SocketIoSharedService = inject(SocketIoSharedService)

	destroyObservable: Subject<void> = new Subject()

	socketLinkObservable: Observable<SocketLink> =
		this.socketIoSharedService.getSocketLink('/lrt/processings')

	statesListObservable: Observable<StatesListLrtSequenceProcessing> =
		this.socketLinkObservable.pipe(
			switchMap((link: SocketLink) => {
				return link.receive<StatesListLrtSequenceProcessing>({
					event: 'get-sequences-states',
					destroyObservable: this.destroyObservable,
					disconnectWhenDestruction: true,
					zodValidationSchema: statesListLrtSequenceProcessingSchema,
					autoEmit: true,
				})
			})
		)

	ngOnDestroy(): void {
		this.destroyObservable.next()
		this.destroyObservable.complete()
	}
}

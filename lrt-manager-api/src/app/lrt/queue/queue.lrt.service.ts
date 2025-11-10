import {
	Code500HttpError,
	HttpError,
	OnInitLifecycleDecoratorObject,
	Service,
} from 'ws-lib'
import { QueueProcessing } from '../../processing/queue/queue.processing'
import { LrtSequenceProcessing } from '../../processing/sequence/lrt/lrt.sequence.processing'
import { SequencesCacheLrtService } from '../sequences-cache/sequences-cache.lrt.service'

@Service()
export class QueueLrtService implements OnInitLifecycleDecoratorObject {
	private _queue: QueueProcessing<LrtSequenceProcessing> =
		new QueueProcessing()

	public constructor(
		private sequencesCacheLrtService: SequencesCacheLrtService
	) {}

	public get queue(): QueueProcessing<LrtSequenceProcessing> {
		return this._queue
	}

	onInit(): void {
		this.queue.sequenceEndingSubject.subscribe(() => {
			this.sequencesCacheLrtService.cacheHandler
				.updateAllSequencesData()
				.catch((error: unknown) => {
					if (!(error instanceof HttpError))
						new Code500HttpError((error as any).message)
				})
		})
	}
}

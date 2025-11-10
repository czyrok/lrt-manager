import { Service } from 'ws-lib'
import { ReadOnlyQueueLrtService } from '../queue/read-only.queue.lrt.service'
import { CacheHandlerSequenceProcessing } from '../../processing/sequence/cache-handler/cache-handler.sequence.processing'

@Service()
export class SequencesCacheLrtService {
	private _cacheHandler: CacheHandlerSequenceProcessing =
		new CacheHandlerSequenceProcessing(this.readOnlyQueueLrtService.queue)

	public constructor(
		private readOnlyQueueLrtService: ReadOnlyQueueLrtService
	) {}

	public get cacheHandler(): CacheHandlerSequenceProcessing {
		return this._cacheHandler
	}
}

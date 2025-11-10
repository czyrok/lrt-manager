import { Service } from 'ws-lib'
import { QueueProcessing } from '../../processing/queue/queue.processing'

@Service()
export class ReadOnlyQueueLrtService {
	private _queue: QueueProcessing = new QueueProcessing()

	public get queue(): QueueProcessing {
		return this._queue
	}
}

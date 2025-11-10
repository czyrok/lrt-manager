import { Observable, Subject, filter, map } from 'rxjs'
import { Code500HttpError } from 'ws-lib'
import { SequenceProcessing } from '../sequence.processing'
import { StageSequenceProcessing } from '../stage/stage.sequence.processing'
import { EventStateSequenceProcessing } from '../state/event/event.state.sequence.processing'
import { QueueProcessing } from '../../queue/queue.processing'

export class CacheHandlerSequenceProcessing {
	private _updateSequencesDataSubject: Subject<SequenceProcessing> =
		new Subject()

	private _registeredSequences: Array<SequenceProcessing> = new Array()
	private _cache: Map<string, unknown> = new Map()

	public constructor(private _queue: QueueProcessing) {}

	private get updateSequencesDataSubject(): Subject<SequenceProcessing> {
		return this._updateSequencesDataSubject
	}

	private get registeredSequences(): Array<SequenceProcessing> {
		return this._registeredSequences
	}

	private get cache(): Map<string, unknown> {
		return this._cache
	}

	private get queue(): QueueProcessing {
		return this._queue
	}

	private async executeSequence<TData>(
		sequence: SequenceProcessing<any, TData>
	): Promise<TData> {
		return new Promise(
			(
				resolve: (result: TData) => void,
				reject: (error: unknown) => void
			) => {
				sequence
					.observeStateEvent(StageSequenceProcessing.FINISHED)
					.subscribe((event: EventStateSequenceProcessing) => {
						if (event.state.data) {
							resolve(event.state.data)
						} else {
							reject(
								new Code500HttpError(
									'No output from the sequence'
								)
							)
						}
					})

				this.queue.push(sequence)
			}
		)
	}

	private async handleSequenceResultGetting<TData>(
		sequence: SequenceProcessing<any, TData>,
		update: boolean = false
	): Promise<TData> {
		if (!update && this.cache.has(sequence.state.token.tokenId)) {
			return this.cache.get(sequence.state.token.tokenId) as TData
		}

		const data: TData = await this.executeSequence<TData>(sequence)

		this.cache.set(sequence.state.token.tokenId, data)
		this.updateSequencesDataSubject.next(sequence)

		return data
	}

	public async registerSequence(sequence: SequenceProcessing): Promise<void> {
		if (!sequence.isInitialized())
			throw new Code500HttpError('Sequence not Initialized')

		const alreadyExist: boolean = this.registeredSequences.find(
			(registeredSequence: SequenceProcessing) =>
				registeredSequence.state.token.tokenId ===
				sequence.state.token.tokenId
		)
			? true
			: false

		if (alreadyExist) return

		this.registeredSequences.push(sequence)

		await this.handleSequenceResultGetting(sequence)
	}

	public async updateAllSequencesData(): Promise<void> {
		for (const registeredSequence of this.registeredSequences) {
			await this.handleSequenceResultGetting(registeredSequence, true)
		}
	}

	public async get<TData>(
		sequence: SequenceProcessing<any, TData>
	): Promise<TData> {
		if (!sequence.isInitialized())
			throw new Code500HttpError('Sequence not Initialized')

		await this.registerSequence(sequence)

		const data: TData = await this.handleSequenceResultGetting<TData>(
			sequence
		)

		return data
	}

	public observeSequenceDataUpdate<TData>(
		sequence: SequenceProcessing<any, TData>
	): Observable<TData> {
		if (!sequence.isInitialized())
			throw new Code500HttpError('Sequence not Initialized')

		return this.updateSequencesDataSubject.pipe(
			filter(
				(registeredSequence) =>
					registeredSequence.state.token.tokenId ===
					sequence.state.token.tokenId
			),
			map((registeredSequence: SequenceProcessing<any, TData>) => {
				return this.cache.get(
					registeredSequence.state.token.tokenId
				) as TData
			})
		)
	}
}

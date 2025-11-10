import { Observable, Subject, Subscriber } from 'rxjs'
import { Processing } from '../../processing'
import { TupleProcessing } from '../../tuple/tuple.processing'
import { CallbackTupleStreamWrapperSequenceProcessing } from './callback-tuple/callback-tuple.stream-wrapper.sequence.processing'
import { StateProcessing } from '../../state/state.processing'
import { zip } from '../../../pipe/zip.pipe'
import { share } from '../../../pipe/share.pipe'
import { barrier } from '../../../pipe/barrier.pipe'
import { SequenceProcessing } from '../sequence.processing'
import { StageSequenceProcessing } from '../stage/stage.sequence.processing'
import { buffer } from '../../../pipe/buffer.pipe'

export class StreamWrapperSequenceProcessing<TSource> {
	public constructor(
		private _associatedSequence: SequenceProcessing,
		private _processingStatesList: Array<StateProcessing>,
		private _observable: Observable<TSource>
	) {}

	public get associatedSequence(): SequenceProcessing {
		return this._associatedSequence
	}

	public get processingStatesList(): Array<StateProcessing> {
		return this._processingStatesList
	}

	public get observable(): Observable<TSource> {
		return this._observable
	}

	public barrier(): StreamWrapperSequenceProcessing<null> {
		return new StreamWrapperSequenceProcessing(
			this.associatedSequence,
			this.processingStatesList,
			this.observable.pipe(barrier())
		)
	}

	private waitingPipe(
		waitingSubject: Subject<void>
	): (source: Observable<TSource>) => Observable<TSource> {
		const associatedSequence: SequenceProcessing = this.associatedSequence

		return (source: Observable<TSource>) => {
			return new Observable((subscriber: Subscriber<TSource>) => {
				return source.subscribe({
					next: (data: TSource) => {
						waitingSubject.subscribe(() => {
							waitingSubject.complete()

							associatedSequence.updateStage(
								StageSequenceProcessing.IN_PROGRESS
							)

							subscriber.next(data)
							subscriber.complete()
						})

						associatedSequence.updateStage(
							StageSequenceProcessing.AWAITING_ACTION
						)
					},
				})
			})
		}
	}

	public buffer(): StreamWrapperSequenceProcessing<Array<TSource>> {
		return new StreamWrapperSequenceProcessing(
			this.associatedSequence,
			this.processingStatesList,
			this.observable.pipe(buffer())
		)
	}

	public wait(
		waitingSubject: Subject<void>
	): StreamWrapperSequenceProcessing<TSource> {
		return new StreamWrapperSequenceProcessing(
			this.associatedSequence,
			this.processingStatesList,
			this.observable.pipe(this.waitingPipe(waitingSubject))
		)
	}

	public pipe<TResult>(
		process: Processing<TSource, TResult>
	): StreamWrapperSequenceProcessing<TResult> {
		this.processingStatesList.push(process.state)

		return new StreamWrapperSequenceProcessing(
			this.associatedSequence,
			this.processingStatesList,
			this.observable.pipe(process.buildPipe())
		)
	}

	public synchronize<TResults extends Array<unknown>>(
		processArray: TupleProcessing<TSource, TResults>
	): StreamWrapperSequenceProcessing<TResults> {
		const sharedObservable: Observable<TSource> = this.observable.pipe(
			share()
		)

		const pipes: Array<Observable<unknown>> = new Array()

		for (const processkey in processArray) {
			const process: Processing<TSource, unknown> = (processArray as any)[
				processkey
			]

			this.processingStatesList.push(process.state)

			pipes.push(process.buildPipe()(sharedObservable))
		}

		return new StreamWrapperSequenceProcessing(
			this.associatedSequence,
			this.processingStatesList,
			zip(pipes) as Observable<TResults>
		)
	}

	public parallel<TResults extends Array<unknown>>(
		streamWrapperCallbacks: CallbackTupleStreamWrapperSequenceProcessing<
			TSource,
			TResults
		>
	): StreamWrapperSequenceProcessing<TResults> {
		const sharedObservable: Observable<TSource> = this.observable.pipe(
			share()
		)

		const observables: Array<Observable<unknown>> = new Array()

		for (const streamWrapperKey in streamWrapperCallbacks) {
			const streamWrapper: StreamWrapperSequenceProcessing<unknown> = (
				streamWrapperCallbacks as any
			)[streamWrapperKey](
				new StreamWrapperSequenceProcessing(
					this.associatedSequence,
					new Array(),
					sharedObservable
				)
			)

			this.processingStatesList.push(
				...streamWrapper.processingStatesList
			)

			observables.push(streamWrapper.observable)
		}

		return new StreamWrapperSequenceProcessing(
			this.associatedSequence,
			this.processingStatesList,
			zip(observables) as Observable<TResults>
		)
	}
}

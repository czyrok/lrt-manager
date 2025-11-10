import { Observable, Subscriber } from 'rxjs'
import { SequenceProcessing } from './sequence/sequence.processing'
import { StateProcessing } from './state/state.processing'
import { StageProcessing } from './stage/stage.processing'
import { valueBufferLength } from '../pipe/value-buffer-length.pipe'
import { valueBufferIndex } from '../pipe/value-buffer-index.pipe'
import { HandlerProcessing } from './handler/handler.processing'
import { IndexerValues } from '../values/indexer.values'

export abstract class Processing<TSource, TResult> {
	private _state: StateProcessing

	public constructor(
		private _sequence: SequenceProcessing,
		identity: string,
		name: string
	) {
		this._state = {
			token: {
				tokenIdentity: identity,
				tokenName: name,
			},
			stage: StageProcessing.WAITING,
			retryCount: 0,
		}
	}

	public set state(value: StateProcessing) {
		this._state = value
	}

	public get state(): StateProcessing {
		return this._state
	}

	public get sequence(): SequenceProcessing {
		return this._sequence
	}

	abstract process(
		sourceValue: TSource,
		handler: HandlerProcessing<TResult>
	): void | Promise<void>

	public start(): void {
		// TODO: Modifier log
		console.log('process start ' + this.state.token.tokenName)

		this.updateStage(StageProcessing.IN_PROGRESS)
	}

	public newData(data: unknown): void {
		this.state.data = data

		this.updateStage(StageProcessing.IN_PROGRESS)
	}

	public finish(): void {
		// TODO: Modifier log
		console.log('process end ' + this.state.token.tokenName)

		this.updateStage(StageProcessing.FINISHED)
	}

	public updateStage(stage: StageProcessing): void {
		this.state.stage = stage
		this.sequence.informProcessingStage(this.state)
	}

	public buildPipe(): (source: Observable<TSource>) => Observable<TResult> {
		return (source: Observable<TSource>) => {
			return new Observable((subscriber: Subscriber<TResult>) => {
				const indexer: IndexerValues<TResult> = new IndexerValues(
					subscriber
				)

				let valuesCount: number = -1

				return source
					.pipe(valueBufferLength())
					.pipe(valueBufferIndex())
					.subscribe({
						next: async (data: [[TSource, number], number]) => {
							const valuesBufferLength: number = data[0][1]
							const valueIndex = data[1]
							const value = data[0][0]

							if (valuesCount < 0) {
								valuesCount = valuesBufferLength

								this.start()
							}

							await this.process(structuredClone(value), {
								getPassingRemainingCount: () => {
									return valuesCount
								},
								next: async (
									resultValue: TResult,
									updateData?: boolean
								) => {
									await indexer.checkIndex(
										valueIndex,
										true,
										resultValue
									)

									if (updateData) this.newData(resultValue)
								},
								skip: async () => {
									await indexer.checkIndex(valueIndex, false)
								},
								complete: () => {
									valuesCount--

									if (valuesCount <= 0) {
										this.finish()

										subscriber.complete()
									}

									return valuesCount
								},
							})
						},
						error: (error: unknown) => {
							// TODO: gérer l'erreur
							console.log(error)
						},
					})
			})
		}
	}
}

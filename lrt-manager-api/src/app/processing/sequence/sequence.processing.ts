import {
	of,
	Observable,
	fromEvent,
	takeWhile,
	map,
	filter,
	Subject,
} from 'rxjs'
import { v4 } from 'uuid'
import { EventStateSequenceProcessing } from './state/event/event.state.sequence.processing'
import { StateSequenceProcessing } from './state/state.sequence.processing'
import { StreamWrapperSequenceProcessing } from './stream-wrapper/stream-wrapper.sequence.processing'
import { StageSequenceProcessing } from './stage/stage.sequence.processing'
import { StateProcessing } from '../state/state.processing'
import { AdditionalInfoSequenceProcessing } from './additional-info/additional-info.sequence.processing'

export abstract class SequenceProcessing<
	TSource = any,
	TResult = any,
	TState extends StateSequenceProcessing = StateSequenceProcessing,
	TAdditionalInfo extends AdditionalInfoSequenceProcessing = AdditionalInfoSequenceProcessing
> extends EventTarget {
	private _finalStreamWrapper!: StreamWrapperSequenceProcessing<TResult>

	private _waitingConfirmationSubject: Subject<void> = new Subject()

	private _state!: TState

	public constructor(private _autoConfirm: boolean = false) {
		super()

		if (this.autoConfirm) this.waitingConfirmationSubject.complete()
	}

	private get finalStreamWrapper(): StreamWrapperSequenceProcessing<TResult> {
		return this._finalStreamWrapper
	}

	protected get waitingConfirmationSubject(): Subject<void> {
		return this._waitingConfirmationSubject
	}

	public get state(): TState {
		return this._state
	}

	public get autoConfirm(): boolean {
		return this._autoConfirm
	}

	abstract declare(
		streamWrapper: StreamWrapperSequenceProcessing<TSource>
	): StreamWrapperSequenceProcessing<TResult>

	public init(
		options: {
			source: TSource
			name: string
		} & TAdditionalInfo
	): void {
		this._state = {
			token: {
				tokenId: v4(),
				tokenName: options.name,
			},
			stage: StageSequenceProcessing.WAITING,
			processingStatesList: new Array(),
			additionalInfo: options.additionalInfo,
		} as TState

		const streamWrapper: StreamWrapperSequenceProcessing<TSource> =
			new StreamWrapperSequenceProcessing(
				this,
				new Array(),
				of(options.source)
			)

		const declaredStreamWrapper: StreamWrapperSequenceProcessing<TResult> =
			this.declare(streamWrapper)

		this._finalStreamWrapper = declaredStreamWrapper

		this.state.processingStatesList =
			declaredStreamWrapper.processingStatesList
	}

	public isInitialized(): boolean {
		return this.state ? true : false
	}

	public formatObject<TObject extends {}>(object: TObject): string {
		let objectFormated: string = '{ '

		let first: boolean = true

		for (const objectKey in object) {
			if (!first) objectFormated = `${objectFormated},`

			objectFormated = `${objectFormated} ${objectKey}: `

			const objectValue: any = object[objectKey]

			if (objectValue instanceof Object) {
				objectFormated = `${objectFormated}${this.formatObject(
					objectValue
				)}`
			} else {
				objectFormated = `${objectFormated}${objectValue.toString()}`
			}

			first = false
		}

		return `${objectFormated} }`
	}

	public informProcessingStage(
		updatedProcessingState: StateProcessing
	): boolean {
		for (
			let processingStateIndex = 0;
			processingStateIndex < this.state.processingStatesList.length;
			processingStateIndex++
		) {
			const processingState: StateProcessing =
				this.state.processingStatesList[processingStateIndex]

			if (
				processingState.token.tokenIdentity ===
				updatedProcessingState.token.tokenIdentity
			) {
				this.state.processingStatesList[processingStateIndex] =
					updatedProcessingState

				break
			}
		}

		return this.dispatchStateEvent()
	}

	public dispatchStateEvent(): boolean {
		const anyEvent: EventStateSequenceProcessing =
			new EventStateSequenceProcessing(
				this.state,
				StageSequenceProcessing.ANY
			)

		const event: EventStateSequenceProcessing =
			new EventStateSequenceProcessing(this.state)

		this.dispatchEvent(anyEvent)

		return this.dispatchEvent(event)
	}

	public observeStateEvent(
		sequenceStage: StageSequenceProcessing
	): Observable<EventStateSequenceProcessing> {
		return fromEvent(
			this,
			EventStateSequenceProcessing.buildEventType(sequenceStage)
		).pipe(
			filter(
				(event: Event) => event instanceof EventStateSequenceProcessing
			),
			map((event: Event) => event as EventStateSequenceProcessing),
			takeWhile((event: EventStateSequenceProcessing) => {
				if (
					event.state.stage === StageSequenceProcessing.FINISHED ||
					event.state.stage === StageSequenceProcessing.ERROR
				) {
					return false
				}

				return true
			}, true)
		)
	}

	public updateStage(stage: StageSequenceProcessing): void {
		if (
			this.autoConfirm &&
			stage === StageSequenceProcessing.AWAITING_ACTION
		)
			return

		this.state.stage = stage

		this.dispatchStateEvent()
	}

	public async trigger(): Promise<TResult> {
		// TODO: Modifier log
		console.log(`starting sequence` + this.state.token.tokenName)

		this.updateStage(StageSequenceProcessing.IN_PROGRESS)

		return new Promise((resolve: (value: TResult) => void) => {
			this.finalStreamWrapper.observable.subscribe({
				next: (data: TResult) => {
					// TODO: Modifier log
					console.log(`ending sequence` + this.state.token.tokenName)

					this.state.data = data

					this.updateStage(StageSequenceProcessing.FINISHED)

					resolve(data)
				},
			})
		})
	}
}

import { Observable, Subject, Subscriber, concatMap } from 'rxjs'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { ListSequenceProcessing } from '../sequence/list/list.sequence.processing'

export class QueueProcessing<
	TSequence extends SequenceProcessing = SequenceProcessing
> {
	private _sequenceStartingSubject: Subject<TSequence> = new Subject()
	private _sequenceEndingSubject: Subject<TSequence> = new Subject()

	private _sequencesListObject: ListSequenceProcessing<TSequence> =
		new ListSequenceProcessing()
	private _sequenceSubject: Subject<TSequence> = new Subject()

	public constructor() {
		this.sequenceSubject
			.pipe(concatMap(this.sequential()))
			.subscribe((sequence: TSequence) => {
				this.sequencesListObject.update()

				this.sequenceEndingSubject.next(sequence)
			})
	}

	public get sequenceStartingSubject(): Subject<TSequence> {
		return this._sequenceStartingSubject
	}

	public get sequenceEndingSubject(): Subject<TSequence> {
		return this._sequenceEndingSubject
	}

	public get sequencesListObject(): ListSequenceProcessing<TSequence> {
		return this._sequencesListObject
	}

	private get sequenceSubject(): Subject<TSequence> {
		return this._sequenceSubject
	}

	private sequential(): (sequence: TSequence) => Observable<TSequence> {
		const sequenceStartingSubject: Subject<TSequence> =
			this.sequenceStartingSubject

		return (sequence: TSequence) => {
			return new Observable((Subscriber: Subscriber<any>) => {
				sequenceStartingSubject.next(sequence)

				sequence.trigger().then((data: any) => {
					Subscriber.next(data)
					Subscriber.complete()
				})
			})
		}
	}

	public push(sequence: TSequence): void {
		this.sequencesListObject.update(sequence)
		this.sequenceSubject.next(sequence)
	}
}

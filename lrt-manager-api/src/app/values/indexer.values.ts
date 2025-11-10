import { Subject, filter, take, Subscriber } from 'rxjs'

export class IndexerValues<TValue> {
	private _indexSubject: Subject<number> = new Subject()
	private _currentIndex: number = -1

	public constructor(private _subscriber: Subscriber<TValue>) {}

	public get indexSubject(): Subject<number> {
		return this._indexSubject
	}

	private set currentIndex(value: number) {
		this._currentIndex = value
	}

	public get currentIndex(): number {
		return this._currentIndex
	}

	public get subscriber(): Subscriber<TValue> {
		return this._subscriber
	}

	public async checkIndex(
		index: number,
		sendNextValue: boolean,
		value?: TValue
	): Promise<void> {
		if (this.currentIndex < index - 1) {
			await this.waitForIndex(index)
			await this.notifyIndexUpdating(index, sendNextValue, value)
		} else {
			await this.notifyIndexUpdating(index, sendNextValue, value)
		}
	}

	public async waitForIndex(index: number): Promise<void> {
		return new Promise((resolve) => {
			this.indexSubject
				.pipe(
					filter((currentIndex) => currentIndex == index - 1),
					take(1)
				)
				.subscribe(() => {
					resolve()
				})
		})
	}

	public async notifyIndexUpdating(
		index: number,
		sendNextValue: boolean,
		value?: TValue
	): Promise<void> {
		if (sendNextValue) this.subscriber.next(value)

		this.currentIndex = index

		this.indexSubject.next(this.currentIndex)
	}
}

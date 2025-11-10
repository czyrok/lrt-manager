import { Observable, Subject, Subscriber, Subscription, take } from 'rxjs'
import { buffer } from './buffer.pipe'

export function share<TValue>(): (
	source: Observable<TValue>
) => Observable<TValue> {
	return (source: Observable<TValue>) => {
		let sourceSubscription: Subscription | undefined = undefined

		let valuesAreInit = false
		const waitForInit: Subject<void> = new Subject()
		const valuesArray: Array<TValue> = new Array()

		return new Observable((subscriber: Subscriber<TValue>) => {
			if (!sourceSubscription) {
				sourceSubscription = source.pipe(buffer(), take(1)).subscribe({
					next: (values: Array<TValue>) => {
						valuesArray.push(...values)
						valuesAreInit = true

						waitForInit.next()
					},
				})
			}

			if (valuesAreInit) {
				for (const value of valuesArray) {
					subscriber.next(value)
				}

				subscriber.complete()
			} else {
				waitForInit.pipe(take(1)).subscribe(() => {
					for (const value of valuesArray) {
						subscriber.next(value)
					}

					subscriber.complete()
				})
			}
		})
	}
}

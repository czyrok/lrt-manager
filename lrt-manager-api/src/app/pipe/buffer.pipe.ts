import { Observable, Subscriber } from 'rxjs'

export function buffer<TValue>(): (
	source: Observable<TValue>
) => Observable<Array<TValue>> {
	return (source: Observable<TValue>) => {
		return new Observable((subscriber: Subscriber<Array<TValue>>) => {
			const valuesToStore: Array<TValue> = new Array()

			return source.subscribe({
				next: (value: TValue) => {
					valuesToStore.push(value)
				},
				complete: () => {
					subscriber.next(valuesToStore)
					subscriber.complete()
				},
			})
		})
	}
}

import { Observable, Subscriber } from 'rxjs'
import { buffer } from './buffer.pipe'

export function valueBufferLength<TValue>(): (
	source: Observable<TValue>
) => Observable<[TValue, number]> {
	return (source: Observable<TValue>) => {
		return new Observable((subscriber: Subscriber<[TValue, number]>) => {
			return source.pipe(buffer()).subscribe({
				next: (values: Array<TValue>) => {
					for (const value of values) {
						subscriber.next([value, values.length])
					}

					subscriber.complete()
				},
			})
		})
	}
}

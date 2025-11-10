import { Observable, Subscriber } from 'rxjs'
import { buffer } from './buffer.pipe'

export function valueBufferIndex<TValue>(): (
	source: Observable<TValue>
) => Observable<[TValue, number]> {
	return (source: Observable<TValue>) => {
		return new Observable((subscriber: Subscriber<[TValue, number]>) => {
			return source.pipe(buffer()).subscribe({
				next: (values: Array<TValue>) => {
					for (
						let valueIndex = 0;
						valueIndex < values.length;
						valueIndex++
					) {
						subscriber.next([values[valueIndex], valueIndex])
					}

					subscriber.complete()
				},
			})
		})
	}
}

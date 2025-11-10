import { Observable, Subscriber } from 'rxjs'
import { buffer } from './buffer.pipe'

export function barrier(): (source: Observable<any>) => Observable<null> {
	return (source: Observable<any>) => {
		return new Observable((subscriber: Subscriber<null>) => {
			return source.pipe(buffer()).subscribe({
				next: () => {
					subscriber.next()
					subscriber.complete()
				},
			})
		})
	}
}

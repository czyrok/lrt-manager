import { Observable, Subscriber } from 'rxjs'
import { valueBufferLength } from './value-buffer-length.pipe'

export function zip(
	sources: Array<Observable<unknown>>
): Observable<Array<unknown>> {
	return new Observable((subscriber: Subscriber<Array<unknown>>) => {
		const fakeValue: Symbol = Symbol('Fake value')

		let valuesIndex: number = 0

		const sourcesData: Array<Array<unknown>> = new Array()

		for (const _source of sources) {
			sourcesData.push(new Array())
		}

		for (let sourceIndex = 0; sourceIndex < sources.length; sourceIndex++) {
			const source = sources[sourceIndex].pipe(valueBufferLength())

			const sourceData = sourcesData[sourceIndex]

			let valuesCount = 0

			source.subscribe({
				next: (data: [unknown, number]) => {
					if (sourceData.length == 0)
						for (
							let dataCount = 0;
							dataCount < data[1];
							dataCount++
						) {
							sourceData.push(fakeValue)
						}

					sourceData[valuesCount] = data[0]

					valuesCount++

					valuesIndex = trigger(
						subscriber,
						sourcesData,
						fakeValue,
						valuesIndex
					)
				},
			})
		}
	})
}

function trigger(
	subscriber: Subscriber<Array<unknown>>,
	sourcesData: Array<Array<unknown>>,
	fakeValue: Symbol,
	valuesIndex: number
): number {
	if (canSendValues(sourcesData, fakeValue, valuesIndex)) {
		subscriber.next(getValues(sourcesData, valuesIndex))

		if (isFinished(sourcesData, fakeValue)) subscriber.complete()

		return ++valuesIndex
	}

	return valuesIndex
}

function getValues(
	sourcesData: Array<Array<unknown>>,
	valuesIndex: number
): Array<unknown> {
	const returnedData: Array<unknown> = new Array()

	for (const sourceData of sourcesData) {
		if (sourceData.length > valuesIndex) {
			returnedData.push(sourceData.at(valuesIndex))
		} else {
			returnedData.push(sourceData.at(-1))
		}
	}

	return returnedData
}

function isFinished(sourcesData: Array<Array<unknown>>, fakeValue: Symbol) {
	for (const sourceData of sourcesData) {
		const countSent: number = sourceData.filter(
			(value: unknown) => value !== fakeValue
		).length

		if (countSent < sourceData.length) return false
	}

	return true
}

function canSendValues(
	sourcesData: Array<Array<unknown>>,
	fakeValue: Symbol,
	valuesIndex: number
): boolean {
	for (const sourceData of sourcesData) {
		if (sourceData.length == 0) return false

		if (sourceData.length >= valuesIndex) {
			if (sourceData.at(valuesIndex) === fakeValue) return false
		} else {
			if (sourceData.at(-1) === fakeValue) return false
		}
	}

	return true
}

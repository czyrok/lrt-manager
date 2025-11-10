import {
	Observable,
	Subject,
	filter,
	first,
	fromEvent,
	map,
	merge,
	of,
	share,
	switchMap,
	takeUntil,
	takeWhile,
	tap,
} from 'rxjs'
import { Socket } from 'socket.io-client'
import { z } from 'zod'
import { Response, responseSchema } from '../response/response'

export class SocketLink {
	private _disconnectObservable: Observable<any> = fromEvent(
		this.socket,
		'disconnect'
	)
	private _connectErrorObservable: Observable<any> = fromEvent(
		this.socket,
		'connect_error'
	)

	public constructor(private _socket: Socket) {
		this.connectErrorObservable.subscribe((error: unknown) => {
			// TODO: à gérer
			console.log(error)
		})

		this.socket.connect()
	}

	private get disconnectObservable(): Observable<any> {
		return this._disconnectObservable
	}

	private get connectErrorObservable(): Observable<any> {
		return this._connectErrorObservable
	}

	private get socket(): Socket {
		return this._socket
	}

	public emit(options: { event: string; data?: unknown }): void {
		this.socket.emit(options.event, options.data ? options.data : {})
	}

	public receive<TData>(options: {
		destroyObservable: Observable<any>
		event: string
		disconnectWhenDestruction?: boolean
		destroyWhenDisconnected?: boolean
		zodValidationSchema?: z.AnyZodObject
		autoEmit?: boolean
		autoEmitValue?: unknown
	}): Observable<TData> {
		const connectObservable: Observable<any> = this.socket.connected
			? of(undefined)
			: fromEvent(this.socket, 'connect').pipe(
					filter(() => {
						if (this.socket.connected) return true

						return false
					}),
					takeWhile(() => {
						return options.autoEmit === true
					}, true)
			  )

		const finalObservable: Observable<any> = options.destroyWhenDisconnected
			? merge(
					options.destroyObservable.pipe(first()),
					this.disconnectObservable.pipe(first())
			  )
			: options.destroyObservable

		const messageSubject: Subject<TData> = new Subject()

		finalObservable.subscribe(() => {
			messageSubject.complete()

			if (options.disconnectWhenDestruction && this.socket.active) {
				this.disconnect()
			}
		})

		fromEvent(this.socket, options.event)
			.pipe(
				takeUntil(finalObservable),
				map((response: unknown) => {
					const parsedResponse = responseSchema.safeParse(response)

					if (!parsedResponse.success) {
						// TODO: à gérer
						console.log('merde')
						throw new Error()
					}

					if (!parsedResponse.data.success) {
						// TODO: à gérer
						console.log('merde2')
						throw new Error()
					}

					return parsedResponse.data
				}),
				map((response: Response) => {
					if (!options.zodValidationSchema) return response.data

					const parsedData = options.zodValidationSchema.safeParse(
						response.data
					)

					if (!parsedData.success) {
						// TODO: à gérer
						console.log(response.data, parsedData.error)
						throw new Error()
					}

					return parsedData.data as TData
				})
			)
			.subscribe((message: TData) => {
				messageSubject.next(message)
			})

		return connectObservable
			.pipe(
				tap(() => {
					if (options.autoEmit) {
						this.socket
							.emitWithAck(
								options.event,
								options.autoEmitValue ?? {}
							)
							.then(() => {
								options.autoEmit = false
							})
					}
				}),
				switchMap(() => messageSubject)
			)
			.pipe(share())
	}

	public connect(): void {
		this.socket.connect()
	}

	public disconnect(): void {
		this.socket.disconnect()
	}
}

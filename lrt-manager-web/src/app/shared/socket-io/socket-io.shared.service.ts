import { Injectable } from '@angular/core'
import { Manager } from 'socket.io-client'
import { SocketLink } from 'src/app/socket-link/socket-link'
import { environment } from 'src/environments/environment'
import { AuthSharedService } from '../auth/auth.shared.service'
import { Observable, of, share, switchMap } from 'rxjs'

@Injectable({
	providedIn: 'root',
})
export class SocketIoSharedService {
	private _socketIoManager: Manager = new Manager(
		`${environment.lrtManagerApi.url}:${environment.lrtManagerApi.port}`,
		{
			autoConnect: true,
			transports: ['websocket'],
			withCredentials: true,
		}
	)

	public constructor(private authSharedService: AuthSharedService) {}

	private get socketIoManager(): Manager {
		return this._socketIoManager
	}

	public getSocketLink(scope: string): Observable<SocketLink> {
		return this.authSharedService
			.getTokenId()
			.pipe(
				switchMap((idToken: string) => {
					return of(
						new SocketLink(
							this.socketIoManager.socket(scope, {
								auth: {
									bearer: idToken,
								},
							})
						)
					)
				})
			)
			.pipe(share())
	}
}

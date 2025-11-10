import { Inject, Injectable } from '@angular/core'
import {
	MSAL_GUARD_CONFIG,
	MsalGuardConfiguration,
	MsalService,
} from '@azure/msal-angular'
import {
	AccountInfo,
	AuthenticationResult,
	RedirectRequest,
	SilentRequest,
} from '@azure/msal-browser'
import { Observable, map } from 'rxjs'
import { environment } from 'src/environments/environment'

@Injectable({
	providedIn: 'root',
})
export class AuthSharedService {
	constructor(
		@Inject(MSAL_GUARD_CONFIG)
		private msalGuardConfiguration: MsalGuardConfiguration,
		private msalService: MsalService
	) {}

	getActiveAccount(): AccountInfo | null {
		return this.msalService.instance.getActiveAccount()
	}

	isLogged(): boolean {
		const activeAccount: AccountInfo | null = this.getActiveAccount()

		if (!activeAccount) return false

		return true
	}

	getTokenId(): Observable<string> {
		const activeAccount: AccountInfo | null = this.getActiveAccount()

		// TODO: à gérer
		if (!activeAccount) throw new Error()

		const silentRequest: SilentRequest = {
			scopes: environment.msalConfig.apiConfig.scopes,
			account: activeAccount,
		}

		return this.msalService.acquireTokenSilent(silentRequest).pipe(
			map((authenticationResult: AuthenticationResult) => {
				return authenticationResult.idToken
			})
		)
	}

	login(): void {
		this.msalService.loginRedirect({
			...this.msalGuardConfiguration.authRequest,
		} as RedirectRequest)
	}

	logout(): void {
		this.msalService.logoutRedirect()
	}
}

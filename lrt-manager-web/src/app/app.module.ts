import { NgModule } from '@angular/core'
import { BrowserModule } from '@angular/platform-browser'

import { AppComponent } from './app.component'

import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http'
import {
	IPublicClientApplication,
	PublicClientApplication,
	InteractionType,
	BrowserCacheLocation,
	LogLevel,
	BrowserUtils,
} from '@azure/msal-browser'
import {
	MsalGuard,
	MsalInterceptor,
	MsalBroadcastService,
	MsalInterceptorConfiguration,
	MsalModule,
	MsalService,
	MSAL_GUARD_CONFIG,
	MSAL_INSTANCE,
	MSAL_INTERCEPTOR_CONFIG,
	MsalGuardConfiguration,
	MsalRedirectComponent,
} from '@azure/msal-angular'
import { environment } from 'src/environments/environment'
import { RouterModule } from '@angular/router'
import { MonacoEditorModule } from '@materia-ui/ngx-monaco-editor'

const isIE =
	window.navigator.userAgent.indexOf('MSIE ') > -1 ||
	window.navigator.userAgent.indexOf('Trident/') > -1 // Remove this line to use Angular Universal

export function loggerCallback(logLevel: LogLevel, message: string) {
	//console.log(message)
}

export function MSALInstanceFactory(): IPublicClientApplication {
	return new PublicClientApplication({
		auth: {
			clientId: environment.msalConfig.auth.clientId,
			authority: environment.msalConfig.auth.authority,
			redirectUri: '/',
			postLogoutRedirectUri: '/',
		},
		cache: {
			cacheLocation: BrowserCacheLocation.LocalStorage,
			storeAuthStateInCookie: isIE, // set to true for IE 11. Remove this line to use Angular Universal
		},
		system: {
			allowNativeBroker: false, // Disables WAM Broker
			loggerOptions: {
				loggerCallback,
				logLevel: LogLevel.Info,
				piiLoggingEnabled: false,
			},
		},
	})
}

export function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
	const protectedResourceMap = new Map<string, Array<string>>()
	protectedResourceMap.set(
		environment.msalConfig.apiConfig.uri,
		environment.msalConfig.apiConfig.scopes
	)

	return {
		interactionType: InteractionType.Redirect,
		protectedResourceMap,
	}
}

export function MSALGuardConfigFactory(): MsalGuardConfiguration {
	return {
		interactionType: InteractionType.Redirect,
		authRequest: {
			scopes: [...environment.msalConfig.apiConfig.scopes],
		},
		loginFailedRoute: '/login-failed',
	}
}

@NgModule({
	declarations: [AppComponent],
	imports: [
		BrowserModule,
		RouterModule.forRoot(
			[
				{
					path: '',
					loadChildren: () =>
						import('./view/view.module').then(
							(module) => module.ViewModule
						),
				},
			],
			{
				// Don't perform initial navigation in iframes or popups
				initialNavigation:
					!BrowserUtils.isInIframe() && !BrowserUtils.isInPopup()
						? 'enabledNonBlocking'
						: 'disabled', // Set to enabledBlocking to use Angular Universal
			}
		),
		HttpClientModule,
		MsalModule,
		MonacoEditorModule,
	],
	providers: [
		{
			provide: HTTP_INTERCEPTORS,
			useClass: MsalInterceptor,
			multi: true,
		},
		{
			provide: MSAL_INSTANCE,
			useFactory: MSALInstanceFactory,
		},
		{
			provide: MSAL_GUARD_CONFIG,
			useFactory: MSALGuardConfigFactory,
		},
		{
			provide: MSAL_INTERCEPTOR_CONFIG,
			useFactory: MSALInterceptorConfigFactory,
		},
		MsalService,
		MsalGuard,
		MsalBroadcastService,
	],
	bootstrap: [AppComponent, MsalRedirectComponent],
})
export class AppModule {}

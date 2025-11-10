import { Component, OnInit } from '@angular/core'
import { filter } from 'rxjs/operators'
import { MsalService, MsalBroadcastService } from '@azure/msal-angular'
import { InteractionStatus, AccountInfo } from '@azure/msal-browser'

@Component({
	selector: 'app-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
	constructor(
		private msalService: MsalService,
		private msalBroadcastService: MsalBroadcastService
	) {}

	ngOnInit(): void {
		this.msalBroadcastService.inProgress$
			.pipe(
				filter(
					(status: InteractionStatus) =>
						status === InteractionStatus.None
				)
			)
			.subscribe(() => {
				const firstAccount: AccountInfo | undefined =
					this.msalService.instance.getAllAccounts().at(0)

				if (firstAccount)
					this.msalService.instance.setActiveAccount(firstAccount)
			})
	}
}

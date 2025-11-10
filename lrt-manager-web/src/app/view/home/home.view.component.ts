import { Component } from '@angular/core'
import { AuthSharedService } from 'src/app/shared/auth/auth.shared.service'

@Component({
	selector: 'app-view-home',
	templateUrl: './home.view.component.html',
	styleUrls: ['./home.view.component.scss'],
})
export class HomeViewComponent {
	constructor(private authSharedService: AuthSharedService) {}

	isLogged(): boolean {
		return this.authSharedService.isLogged()
	}

	login(): void {
		this.authSharedService.login()
	}

	getUserName(): string | undefined {
		return this.authSharedService.getActiveAccount()?.name
	}
}

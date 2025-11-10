import { Component } from '@angular/core'
import { AuthSharedService } from 'src/app/shared/auth/auth.shared.service'

@Component({
	selector: 'app-shared-layout-page-header',
	templateUrl: './header.page.layout.shared.component.html',
	styleUrls: ['./header.page.layout.shared.component.scss'],
})
export class HeaderPageLayoutSharedComponent {
	constructor(private authSharedService: AuthSharedService) {}

	isLogged(): boolean {
		return this.authSharedService.isLogged()
	}

	login(): void {
		this.authSharedService.login()
	}

	logout(): void {
		this.authSharedService.logout()
	}
}

import { NgModule } from '@angular/core'
import { RouterModule } from '@angular/router'
import { HomeViewComponent } from './home/home.view.component'
import { MsalGuard } from '@azure/msal-angular'
import { SharedModule } from '../shared/shared.module'
import { CommonModule } from '@angular/common'

@NgModule({
	declarations: [HomeViewComponent],
	imports: [
		CommonModule,
		RouterModule.forChild([
			{
				path: 'home',
				component: HomeViewComponent,
			},
			{
				path: 'lrt',
				loadChildren: () =>
					import('./lrt/lrt.view.module').then(
						(module) => module.LrtViewModule
					),
				canActivate: [MsalGuard],
			},
			{ path: '**', redirectTo: 'home', pathMatch: 'full' },
		]),
		SharedModule,
	],
})
export class ViewModule {}

import { NgModule } from '@angular/core'
import { RouterModule } from '@angular/router'
import { SharedModule } from 'src/app/shared/shared.module'
import { SynchronizationLrtViewComponent } from './synchronization/synchronization.lrt.view.component'
import { CommonModule } from '@angular/common'

@NgModule({
	declarations: [SynchronizationLrtViewComponent],
	imports: [
		CommonModule,
		RouterModule.forChild([
			{
				path: 'phone-numbers',
				loadChildren: () =>
					import(
						'./phone-numbers/phone-numbers.lrt.view.module'
					).then((module) => module.PhoneNumbersLrtViewModule),
			},
			{
				path: 'files',
				loadChildren: () =>
					import('./files/files.lrt.view.module').then(
						(module) => module.FilesLrtViewModule
					),
			},
			{
				path: 'processings',
				loadChildren: () =>
					import('./processings/processings.lrt.view.module').then(
						(module) => module.ProcessingsLrtViewModule
					),
			},
			{
				path: 'synchronization',
				component: SynchronizationLrtViewComponent,
			},
		]),
		SharedModule,
	],
})
export class LrtViewModule {}

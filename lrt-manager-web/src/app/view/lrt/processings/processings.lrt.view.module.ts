import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { LetDirective } from '@rx-angular/template/let'
import { SharedModule } from 'src/app/shared/shared.module'
import { AllProcessingsLrtViewComponent } from './all/all.processings.lrt.view.component'
import { StatusProcessingsLrtViewComponent } from './status/status.processings.lrt.view.component'
import { ConfirmationProcessingsLrtViewComponent } from './confirmation/confirmation.processings.lrt.view.component'

@NgModule({
	declarations: [
		AllProcessingsLrtViewComponent,
		StatusProcessingsLrtViewComponent,
		ConfirmationProcessingsLrtViewComponent,
	],
	imports: [
		CommonModule,
		RouterModule.forChild([
			{
				path: '',
				component: AllProcessingsLrtViewComponent,
			},
			{
				path: ':sequence_id/status',
				component: StatusProcessingsLrtViewComponent,
			},
			{
				path: ':sequence_id/confirmation',
				component: ConfirmationProcessingsLrtViewComponent,
			},
		]),
		LetDirective,
		SharedModule,
	],
})
export class ProcessingsLrtViewModule {}

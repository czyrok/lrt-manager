import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { LetDirective } from '@rx-angular/template/let'
import { SharedModule } from 'src/app/shared/shared.module'
import { AllPhoneNumbersLrtViewComponent } from './all/all.phone-numbers.lrt.view.component'
import { InfoAddPhoneNumbersLrtViewComponent } from './add/info/info.add.phone-numbers.lrt.view.component'
import { ContentAddPhoneNumbersLrtViewComponent } from './add/content/content.add.phone-numbers.lrt.view.component'

@NgModule({
	declarations: [
		AllPhoneNumbersLrtViewComponent,
		InfoAddPhoneNumbersLrtViewComponent,
		ContentAddPhoneNumbersLrtViewComponent,
	],
	imports: [
		CommonModule,
		RouterModule.forChild([
			{
				path: '',
				component: AllPhoneNumbersLrtViewComponent,
			},
			{
				path: 'add',
				component: InfoAddPhoneNumbersLrtViewComponent,
			},
			{
				path: 'add/content',
				component: ContentAddPhoneNumbersLrtViewComponent,
			},
		]),
		LetDirective,
		SharedModule,
	],
})
export class PhoneNumbersLrtViewModule {}

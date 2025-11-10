import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { LinkInteractiveSharedComponent } from './link/link.interactive.shared.component'
import { ButtonInteractiveSharedComponent } from './button/button.interactive.shared.component'
import { SelectInteractiveSharedComponent } from './select/select.interactive.shared.component'
import { InputInteractiveSharedComponent } from './input/input.interactive.shared.component'
import { ActionInteractiveSharedComponent } from './action/action.interactive.shared.component'
import { TextAreaInteractiveSharedComponent } from './text-area/text-area.interactive.shared.component'

@NgModule({
	declarations: [
		LinkInteractiveSharedComponent,
		ButtonInteractiveSharedComponent,
		SelectInteractiveSharedComponent,
		InputInteractiveSharedComponent,
		ActionInteractiveSharedComponent,
		TextAreaInteractiveSharedComponent,
	],
	imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
	exports: [
		LinkInteractiveSharedComponent,
		ButtonInteractiveSharedComponent,
		SelectInteractiveSharedComponent,
		InputInteractiveSharedComponent,
		ActionInteractiveSharedComponent,
		TextAreaInteractiveSharedComponent,
	],
})
export class InteractiveSharedModule {}

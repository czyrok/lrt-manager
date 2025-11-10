import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HeaderPageLayoutSharedComponent } from './header/header.page.layout.shared.component'
import { CenterPageLayoutSharedComponent } from './center/center.page.layout.shared.component'
import { AllPageLayoutSharedComponent } from './all/all.page.layout.shared.component'
import { InteractiveSharedModule } from '../../interactive/interactive.shared.module'
import { StaticSharedModule } from '../../static/static.shared.module'
import { SplitPageLayoutSharedComponent } from './split/split.page.layout.shared.component'
import { PartChildSplitPageLayoutSharedDirective } from './split/child/part/part.child.split.page.layout.shared.directive'
import { ChildLayoutSharedModule } from '../child/child.layout.shared.module'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'

@NgModule({
	declarations: [
		HeaderPageLayoutSharedComponent,
		CenterPageLayoutSharedComponent,
		AllPageLayoutSharedComponent,
		SplitPageLayoutSharedComponent,
		PartChildSplitPageLayoutSharedDirective,
	],
	imports: [
		CommonModule,
		ReactiveFormsModule,
		InteractiveSharedModule,
		StaticSharedModule,
		ChildLayoutSharedModule,
	],
	exports: [
		CenterPageLayoutSharedComponent,
		AllPageLayoutSharedComponent,
		SplitPageLayoutSharedComponent,
		PartChildSplitPageLayoutSharedDirective,
	],
})
export class PageLayoutSharedModule {}

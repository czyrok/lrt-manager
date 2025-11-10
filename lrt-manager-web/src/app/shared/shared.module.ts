import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { InteractiveSharedModule } from './interactive/interactive.shared.module'
import { StaticSharedModule } from './static/static.shared.module'
import { LayoutSharedModule } from './layout/layout.shared.module'
import { AlertSharedModule } from './alert/alert.shared.module'

@NgModule({
	imports: [
		CommonModule,
		RouterModule,
		InteractiveSharedModule,
		StaticSharedModule,
		LayoutSharedModule,
		AlertSharedModule,
	],
	exports: [
		InteractiveSharedModule,
		StaticSharedModule,
		LayoutSharedModule,
		AlertSharedModule,
	],
})
export class SharedModule {}

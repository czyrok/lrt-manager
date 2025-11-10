import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FlashAlertSharedComponent } from './flash/flash.alert.shared.component'
import { StaticSharedModule } from '../static/static.shared.module'

@NgModule({
	declarations: [FlashAlertSharedComponent],
	imports: [CommonModule, StaticSharedModule],
	exports: [FlashAlertSharedComponent],
})
export class AlertSharedModule {}

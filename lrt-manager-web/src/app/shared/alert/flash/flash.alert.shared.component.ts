import { Component, Input } from '@angular/core'

@Component({
	selector: 'app-shared-alert-flash',
	templateUrl: './flash.alert.shared.component.html',
	styleUrls: ['./flash.alert.shared.component.scss'],
})
export class FlashAlertSharedComponent {
	@Input() message!: string
}

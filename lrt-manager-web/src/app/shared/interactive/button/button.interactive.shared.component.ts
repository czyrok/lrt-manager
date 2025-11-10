import {
	Component,
	EventEmitter,
	HostListener,
	Input,
	Output,
} from '@angular/core'

@Component({
	selector: 'app-shared-interactive-button',
	templateUrl: './button.interactive.shared.component.html',
	styleUrls: ['./button.interactive.shared.component.scss'],
})
export class ButtonInteractiveSharedComponent {
	@Input() appearance: 'button' | 'link' = 'button'
	@Input() highlight: boolean = false
	@Input() scale: boolean = false
	@Input() text!: string

	@Output() clickEvent: EventEmitter<void> = new EventEmitter()

	@HostListener('click') click(): void {
		this.clickEvent.emit()
	}
}

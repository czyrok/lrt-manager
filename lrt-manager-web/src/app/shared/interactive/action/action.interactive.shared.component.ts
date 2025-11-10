import {
	Component,
	EventEmitter,
	HostListener,
	Input,
	Output,
} from '@angular/core'

@Component({
	selector: 'app-shared-interactive-action',
	templateUrl: './action.interactive.shared.component.html',
	styleUrls: ['./action.interactive.shared.component.scss'],
})
export class ActionInteractiveSharedComponent {
	@Input() icofont!: string
	@Input() redirect!: any[] | string | null | undefined

	@Output() clickEvent: EventEmitter<void> = new EventEmitter()

	@HostListener('click') click(): void {
		this.clickEvent.emit()
	}
}

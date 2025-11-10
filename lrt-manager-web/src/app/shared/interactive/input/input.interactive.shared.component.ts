import { Component, EventEmitter, Input, Output } from '@angular/core'
import { FormControl } from '@angular/forms'

@Component({
	selector: 'app-shared-interactive-input',
	templateUrl: './input.interactive.shared.component.html',
	styleUrls: ['./input.interactive.shared.component.scss'],
})
export class InputInteractiveSharedComponent {
	inputText: string = ''

	set inputNgModel(value: string) {
		this.inputText = value
		this.textEvent.emit(value)
	}

	get inputNgModel(): string {
		return this.inputText
	}

	@Input() type: 'text' | 'number' = 'text'
	@Input() placeholder!: string
	@Input() control!: FormControl

	@Output() textEvent: EventEmitter<string> = new EventEmitter()
}

import { Component, EventEmitter, Input, Output } from '@angular/core'
import { FormControl } from '@angular/forms'

@Component({
	selector: 'app-shared-interactive-text-area',
	templateUrl: './text-area.interactive.shared.component.html',
	styleUrls: ['./text-area.interactive.shared.component.scss'],
})
export class TextAreaInteractiveSharedComponent {
	areaText: string = ''

	set textAreaNgModel(value: string) {
		this.areaText = value
		this.textEvent.emit(value)
	}

	get textAreaNgModel(): string {
		return this.areaText
	}

	@Input() placeholder!: string
	@Input() control!: FormControl

	@Output() textEvent: EventEmitter<string> = new EventEmitter()
}

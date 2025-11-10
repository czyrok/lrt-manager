import {
	AfterContentChecked,
	Component,
	EventEmitter,
	Input,
	Output,
} from '@angular/core'
import { FormControl } from '@angular/forms'

@Component({
	selector: 'app-shared-interactive-select',
	templateUrl: './select.interactive.shared.component.html',
	styleUrls: ['./select.interactive.shared.component.scss'],
})
export class SelectInteractiveSharedComponent implements AfterContentChecked {
	choiceKey: string = ''

	set choiceNgModel(value: string) {
		this.choiceKey = value
		this.choiceEvent.emit(value)
	}

	get choiceNgModel(): string {
		return this.choiceKey
	}

	ngAfterContentChecked(): void {
		if (this.required && this.choiceKey === '' && this.choices.length > 0) {
			const firstKeyValue: string = this.choices[0][0]

			this.choiceNgModel = firstKeyValue
		}
	}

	@Input() required: boolean = false
	@Input() name!: string
	@Input() choices: Array<[string, string]> = new Array()
	@Input() control!: FormControl

	@Output() choiceEvent: EventEmitter<string> = new EventEmitter()
}

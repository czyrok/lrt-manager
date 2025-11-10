import { Component, Input } from '@angular/core'

@Component({
	selector: 'app-shared-static-text',
	templateUrl: './text.static.shared.component.html',
	styleUrls: ['./text.static.shared.component.scss'],
})
export class TextStaticSharedComponent {
	@Input() type!: 'h1' | 'h2' | 'h3' | 'p' | 'th' | 'label' | 'error'
	@Input() text!: string
	@Input() colorType!: 'white' | 'black'
}

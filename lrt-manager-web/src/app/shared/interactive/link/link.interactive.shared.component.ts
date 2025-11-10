import { Component, Input } from '@angular/core'

@Component({
	selector: 'app-shared-interactive-link',
	templateUrl: './link.interactive.shared.component.html',
	styleUrls: ['./link.interactive.shared.component.scss'],
})
export class LinkInteractiveSharedComponent {
	@Input() appearance: 'button' | 'link' = 'link'
	@Input() highlight: boolean = false
	@Input() scale: boolean = false
	@Input() redirect!: any[] | string | null | undefined
	@Input() text!: string
}

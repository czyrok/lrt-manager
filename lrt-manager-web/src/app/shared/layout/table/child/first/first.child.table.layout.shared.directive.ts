import { Directive, Input } from '@angular/core'

@Directive({ selector: 'first' })
export class FirstChildTableLayoutSharedDirective {
	@Input() text!: string
	@Input() useForFilter: boolean = true
}

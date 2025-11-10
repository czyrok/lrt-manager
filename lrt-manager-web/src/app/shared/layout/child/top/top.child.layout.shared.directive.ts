import { Directive, TemplateRef, inject } from '@angular/core'

@Directive({ selector: '[top]' })
export class TopChildLayoutSharedDirective {
	public selfTemplateRef: TemplateRef<TopChildLayoutSharedDirective> = inject(
		TemplateRef<TopChildLayoutSharedDirective>
	)
}

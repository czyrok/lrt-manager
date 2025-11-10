import { Directive, TemplateRef, inject, Input } from '@angular/core'

@Directive({ selector: '[content]' })
export class ContentChildLayoutSharedDirective {
	public selfTemplateRef: TemplateRef<ContentChildLayoutSharedDirective> =
		inject(TemplateRef<ContentChildLayoutSharedDirective>)

	@Input() max: boolean = false
}

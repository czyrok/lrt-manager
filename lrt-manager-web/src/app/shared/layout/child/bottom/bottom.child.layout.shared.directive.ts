import { Directive, TemplateRef, inject } from '@angular/core'

@Directive({ selector: '[bottom]' })
export class BottomChildLayoutSharedDirective {
	public selfTemplateRef: TemplateRef<BottomChildLayoutSharedDirective> =
		inject(TemplateRef<BottomChildLayoutSharedDirective>)
}

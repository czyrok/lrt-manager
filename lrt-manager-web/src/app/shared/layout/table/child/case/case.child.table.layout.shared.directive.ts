import { Directive, Input, ContentChild } from '@angular/core'
import { ContentChildLayoutSharedDirective } from '../../../child/content/content.child.layout.shared.directive'

@Directive({ selector: 'case' })
export class CaseChildTableLayoutSharedDirective {
	@ContentChild(ContentChildLayoutSharedDirective)
	content!: ContentChildLayoutSharedDirective

	@Input() text!: string
}

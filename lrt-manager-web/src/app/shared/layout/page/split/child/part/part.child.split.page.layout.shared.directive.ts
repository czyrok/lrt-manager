import {
	ContentChild,
	ContentChildren,
	Directive,
	Input,
	QueryList,
} from '@angular/core'
import { UntypedFormGroup } from '@angular/forms'
import { BottomChildLayoutSharedDirective } from 'src/app/shared/layout/child/bottom/bottom.child.layout.shared.directive'
import { ContentChildLayoutSharedDirective } from 'src/app/shared/layout/child/content/content.child.layout.shared.directive'
import { TopChildLayoutSharedDirective } from 'src/app/shared/layout/child/top/top.child.layout.shared.directive'

@Directive({ selector: 'part' })
export class PartChildSplitPageLayoutSharedDirective {
	@ContentChild(TopChildLayoutSharedDirective)
	top!: TopChildLayoutSharedDirective

	@ContentChildren(ContentChildLayoutSharedDirective)
	contents!: QueryList<ContentChildLayoutSharedDirective>

	@ContentChild(BottomChildLayoutSharedDirective)
	bottom!: BottomChildLayoutSharedDirective

	@Input() partForm!: UntypedFormGroup
}

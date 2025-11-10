import {
	Component,
	ContentChild,
	ContentChildren,
	QueryList,
	TemplateRef,
} from '@angular/core'
import { ContentChildLayoutSharedDirective } from '../../child/content/content.child.layout.shared.directive'

@Component({
	selector: 'app-shared-layout-page-all',
	templateUrl: './all.page.layout.shared.component.html',
	styleUrls: ['./all.page.layout.shared.component.scss'],
})
export class AllPageLayoutSharedComponent {
	@ContentChild('top') topTemplateRef!: TemplateRef<any>

	@ContentChildren(ContentChildLayoutSharedDirective)
	contents!: QueryList<ContentChildLayoutSharedDirective>

	@ContentChild('bottom') bottomTemplateRef!: TemplateRef<any>
}

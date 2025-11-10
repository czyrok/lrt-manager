import {
	Component,
	ContentChild,
	ContentChildren,
	QueryList,
	TemplateRef,
} from '@angular/core'
import { PartChildSplitPageLayoutSharedDirective } from './child/part/part.child.split.page.layout.shared.directive'

@Component({
	selector: 'app-shared-layout-page-split',
	templateUrl: './split.page.layout.shared.component.html',
	styleUrls: ['./split.page.layout.shared.component.scss'],
})
export class SplitPageLayoutSharedComponent {
	@ContentChild('top') topTemplateRef!: TemplateRef<any>

	@ContentChildren(PartChildSplitPageLayoutSharedDirective)
	parts!: QueryList<PartChildSplitPageLayoutSharedDirective>

	@ContentChild('bottom') bottomTemplateRef!: TemplateRef<any>
}

import {
	Component,
	ContentChild,
	ContentChildren,
	Input,
	QueryList,
	TemplateRef,
} from '@angular/core'
import { UntypedFormGroup } from '@angular/forms'

@Component({
	selector: 'app-shared-layout-page-center',
	templateUrl: './center.page.layout.shared.component.html',
	styleUrls: ['./center.page.layout.shared.component.scss'],
})
export class CenterPageLayoutSharedComponent {
	@Input() pageForm!: UntypedFormGroup

	@ContentChild('top') topTemplateRef!: TemplateRef<any>

	@ContentChildren('content') contentTemplateRefs!: QueryList<
		TemplateRef<any>
	>

	@ContentChild('bottom') bottomTemplateRef!: TemplateRef<any>
}

import {
	Component,
	ContentChildren,
	QueryList,
	TemplateRef,
} from '@angular/core'

@Component({
	selector: 'app-shared-layout-action-bar',
	templateUrl: './action-bar.layout.shared.component.html',
	styleUrls: ['./action-bar.layout.shared.component.scss'],
})
export class ActionBarLayoutSharedComponent {
	@ContentChildren('content') contentTemplateRefs!: QueryList<
		TemplateRef<any>
	>
}

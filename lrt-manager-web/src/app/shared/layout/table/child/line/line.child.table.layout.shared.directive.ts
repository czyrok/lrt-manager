import { ContentChildren, Directive, Input, QueryList } from '@angular/core'
import { FirstChildTableLayoutSharedDirective } from '../first/first.child.table.layout.shared.directive'
import { CaseChildTableLayoutSharedDirective } from '../case/case.child.table.layout.shared.directive'

@Directive({ selector: 'line' })
export class LineChildTableLayoutSharedDirective {
	@ContentChildren(FirstChildTableLayoutSharedDirective)
	firsts!: QueryList<FirstChildTableLayoutSharedDirective>

	@ContentChildren(CaseChildTableLayoutSharedDirective)
	cases!: QueryList<CaseChildTableLayoutSharedDirective>

	@Input() value!: unknown
}

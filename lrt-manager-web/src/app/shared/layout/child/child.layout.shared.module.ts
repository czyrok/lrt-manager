import { NgModule } from '@angular/core'
import { TopChildLayoutSharedDirective } from './top/top.child.layout.shared.directive'
import { ContentChildLayoutSharedDirective } from '../child/content/content.child.layout.shared.directive'
import { BottomChildLayoutSharedDirective } from './bottom/bottom.child.layout.shared.directive'

@NgModule({
	declarations: [
		TopChildLayoutSharedDirective,
		ContentChildLayoutSharedDirective,
		BottomChildLayoutSharedDirective,
	],
	exports: [
		TopChildLayoutSharedDirective,
		ContentChildLayoutSharedDirective,
		BottomChildLayoutSharedDirective,
	],
})
export class ChildLayoutSharedModule {}

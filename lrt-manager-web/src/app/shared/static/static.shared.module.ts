import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { TextStaticSharedComponent } from './text/text.static.shared.component'

@NgModule({
	declarations: [TextStaticSharedComponent],
	imports: [CommonModule],
	exports: [TextStaticSharedComponent],
})
export class StaticSharedModule {}

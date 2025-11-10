import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { PageLayoutSharedModule } from './page/page.layout.shared.module'
import { ActionBarLayoutSharedComponent } from './action-bar/action-bar.layout.shared.component'
import { TableLayoutSharedComponent } from './table/table.layout.shared.component'
import { LineChildTableLayoutSharedDirective } from './table/child/line/line.child.table.layout.shared.directive'
import { FirstChildTableLayoutSharedDirective } from './table/child/first/first.child.table.layout.shared.directive'
import { CaseChildTableLayoutSharedDirective } from './table/child/case/case.child.table.layout.shared.directive'
import { StaticSharedModule } from '../static/static.shared.module'
import { InteractiveSharedModule } from '../interactive/interactive.shared.module'
import { ChildLayoutSharedModule } from './child/child.layout.shared.module'
import { EditorLayoutSharedComponent } from './editor/editor.layout.shared.component'
import { MonacoEditorModule } from '@materia-ui/ngx-monaco-editor'
import { FileEditorLayoutSharedDirective } from './editor/file/file.editor.layout.shared.directive'
import { FormsModule } from '@angular/forms'

@NgModule({
	declarations: [
		ActionBarLayoutSharedComponent,
		FileEditorLayoutSharedDirective,
		EditorLayoutSharedComponent,
		LineChildTableLayoutSharedDirective,
		FirstChildTableLayoutSharedDirective,
		CaseChildTableLayoutSharedDirective,
		TableLayoutSharedComponent,
	],
	imports: [
		CommonModule,
		FormsModule,
		MonacoEditorModule,
		PageLayoutSharedModule,
		StaticSharedModule,
		InteractiveSharedModule,
		ChildLayoutSharedModule,
	],
	exports: [
		PageLayoutSharedModule,
		ChildLayoutSharedModule,
		ActionBarLayoutSharedComponent,
		FileEditorLayoutSharedDirective,
		EditorLayoutSharedComponent,
		LineChildTableLayoutSharedDirective,
		FirstChildTableLayoutSharedDirective,
		CaseChildTableLayoutSharedDirective,
		TableLayoutSharedComponent,
	],
})
export class LayoutSharedModule {}

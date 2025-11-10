import { NgModule } from '@angular/core'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'
import { FormsModule } from '@angular/forms'
import { LetDirective } from '@rx-angular/template/let'
import { SharedModule } from 'src/app/shared/shared.module'
import { AllFilesLrtViewComponent } from './all/all.files.lrt.view.component'
import { InfoAddFilesLrtViewComponent } from './add/info/info.add.files.lrt.view.component'
import { ContentAddFilesLrtViewComponent } from './add/content/content.add.files.lrt.view.component'
import { EditFilesLrtViewComponent } from './edit/edit.files.lrt.view.component'

@NgModule({
	declarations: [
		AllFilesLrtViewComponent,
		InfoAddFilesLrtViewComponent,
		ContentAddFilesLrtViewComponent,
		EditFilesLrtViewComponent,
	],
	imports: [
		CommonModule,
		RouterModule.forChild([
			{
				path: '',
				component: AllFilesLrtViewComponent,
			},
			{
				path: 'add',
				component: InfoAddFilesLrtViewComponent,
			},
			{
				path: 'add/content',
				component: ContentAddFilesLrtViewComponent,
			},
			{
				path: ':file_name/edit',
				component: EditFilesLrtViewComponent,
			},
		]),
		FormsModule,
		LetDirective,
		SharedModule,
	],
})
export class FilesLrtViewModule {}

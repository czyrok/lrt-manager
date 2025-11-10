import {
	AfterViewInit,
	Component,
	ContentChildren,
	EventEmitter,
	Output,
	QueryList,
} from '@angular/core'
import { MonacoStandaloneCodeEditor } from '@materia-ui/ngx-monaco-editor'
import { themeToken, themeConfiguration } from 'lrt-monaco-theme'
import { FileEditorLayoutSharedDirective } from './file/file.editor.layout.shared.directive'
import { XmlFormatterEditorLayoutShared } from './formatter/xml/xml.formatter.editor.layout.shared'

@Component({
	selector: 'app-shared-layout-editor',
	templateUrl: './editor.layout.shared.component.html',
	styleUrls: ['./editor.layout.shared.component.scss'],
})
export class EditorLayoutSharedComponent implements AfterViewInit {
	fileOptions: Array<[string, string]> = new Array()
	selectedFile: string = ''

	editor?: MonacoStandaloneCodeEditor

	ngAfterViewInit(): void {
		for (const file of this.files) {
			this.addTableFilterOption(file)
		}
	}

	addTableFilterOption(file: FileEditorLayoutSharedDirective): void {
		this.fileOptions.push([this.getFileKey(file), file.fileName])
	}

	getFileKey(file: FileEditorLayoutSharedDirective): string {
		return file.fileName.split(' ').join('_').toLocaleLowerCase()
	}

	onEditorInit(editor: MonacoStandaloneCodeEditor) {
		monaco.editor.defineTheme(themeToken, themeConfiguration)
		monaco.editor.setTheme(themeToken)
		monaco.languages.registerDocumentFormattingEditProvider('xml', {
			async provideDocumentFormattingEdits(
				model: monaco.editor.ITextModel
			) {
				return [
					{
						range: model.getFullModelRange(),
						text: XmlFormatterEditorLayoutShared.format(
							model.getValue()
						),
					},
				]
			},
		})

		this.editor = editor
	}

	updateSelectedFile(value: string): void {
		this.selectedFile = value
	}

	thereIsSelectedFile(): boolean {
		if (!this.selectedFile) return false

		return true
	}

	get selectedFileContent(): string {
		const file: FileEditorLayoutSharedDirective | undefined =
			this.getSelectedFile()

		if (!file) return ''

		return file.codeContent
	}

	set selectedFileContent(value: string) {
		const file: FileEditorLayoutSharedDirective | undefined =
			this.getSelectedFile()

		if (!file) return

		file.codeContent = value
	}

	getSelectedFile(): FileEditorLayoutSharedDirective | undefined {
		if (!this.files) return

		for (const file of this.files) {
			if (this.getFileKey(file) === this.selectedFile) return file
		}

		return undefined
	}

	getSelectedFileEditorOptions(): monaco.editor.IStandaloneEditorConstructionOptions {
		return {
			language: 'xml',
			contextmenu: false,
			theme: themeToken,
			autoIndent: 'full',
			formatOnPaste: true,
			formatOnType: true,
			automaticLayout: true,
			readOnly: this.getSelectedFile()?.readOnly,
		}
	}

	formatCode(): void {
		if (!this.editor) return

		this.editor.getAction('editor.action.formatDocument').run()
	}

	@ContentChildren(FileEditorLayoutSharedDirective)
	files!: QueryList<FileEditorLayoutSharedDirective>

	@Output() codeContentEvent: EventEmitter<string> = new EventEmitter()
}

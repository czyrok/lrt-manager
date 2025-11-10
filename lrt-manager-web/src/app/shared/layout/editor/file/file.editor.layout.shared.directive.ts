import { Directive, EventEmitter, Input, Output } from '@angular/core'

@Directive({ selector: 'file' })
export class FileEditorLayoutSharedDirective {
	_codeContent!: string

	get codeContent(): string {
		return this._codeContent
	}

	@Input() set codeContent(value: string) {
		this._codeContent = value

		this.codeContentChange.emit(this.codeContent)
	}

	@Input() fileName!: string

	@Output()
	codeContentChange = new EventEmitter<string>()

	@Input() readOnly: boolean = false
}

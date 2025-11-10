import {
	Component,
	ContentChildren,
	QueryList,
	Input,
	ChangeDetectionStrategy,
	AfterViewInit,
	Output,
	EventEmitter,
} from '@angular/core'
import { LineChildTableLayoutSharedDirective } from './child/line/line.child.table.layout.shared.directive'
import { FirstChildTableLayoutSharedDirective } from './child/first/first.child.table.layout.shared.directive'
import { CaseChildTableLayoutSharedDirective } from './child/case/case.child.table.layout.shared.directive'

@Component({
	selector: 'app-shared-layout-table',
	templateUrl: './table.layout.shared.component.html',
	styleUrls: ['./table.layout.shared.component.scss'],
})
export class TableLayoutSharedComponent implements AfterViewInit {
	selectedLineIndexes: Array<number> = new Array()

	tableFilterText: string = ''
	tableFilterOptions: Array<[string, string]> = new Array()
	choiceTableFilter: string = ''

	get usedTableFilterOptions(): Array<[string, string]> {
		return this.tableFilterOptions.filter(
			(option: [string, string]) => option[0]
		)
	}

	ngAfterViewInit(): void {
		const firstLine: LineChildTableLayoutSharedDirective | undefined =
			this.lines.toArray().at(0)

		if (firstLine) {
			for (const first of firstLine.firsts) {
				this.addTableFilterOption(first)
			}
		}
	}

	addTableFilterOption(first: FirstChildTableLayoutSharedDirective): void {
		if (first.useForFilter)
			this.tableFilterOptions.push([
				first.text.split(' ').join('_').toLocaleLowerCase(),
				first.text,
			])

		if (!first.useForFilter) this.tableFilterOptions.push(['', first.text])
	}

	updateTableFilterText(value: string): void {
		this.unselectAll()

		this.tableFilterText = value
	}

	updateTableFilterChoice(value: string): void {
		this.unselectAll()

		this.choiceTableFilter = value
	}

	filterLine(line: LineChildTableLayoutSharedDirective): boolean {
		if (!this.choiceTableFilter) return true

		const tableFilterOptionIndex: number =
			this.tableFilterOptions.findIndex(
				(option: [string, string]) =>
					option[0] === this.choiceTableFilter
			)

		if (tableFilterOptionIndex >= 0) {
			const lineCase: CaseChildTableLayoutSharedDirective | undefined =
				line.cases.toArray().at(tableFilterOptionIndex)

			if (!lineCase) return true

			if (
				lineCase.text
					.toLocaleLowerCase()
					.match(this.tableFilterText.toLocaleLowerCase())
			) {
				return true
			} else {
				return false
			}
		}

		return true
	}

	isSelected(index: number): boolean {
		const indexOfLineIndex: number = this.selectedLineIndexes.findIndex(
			(lineIndex: number) => lineIndex == index
		)

		if (indexOfLineIndex >= 0) {
			return true
		} else {
			return false
		}
	}

	oneSelected(): boolean {
		return this.selectedLineIndexes.length > 0
	}

	toggleLineSelection(index: number): void {
		if (index == 0) return

		const indexOfLineIndex: number = this.selectedLineIndexes.findIndex(
			(lineIndex: number) => lineIndex == index
		)

		if (indexOfLineIndex >= 0) {
			this.selectedLineIndexes.splice(indexOfLineIndex, 1)
		} else {
			this.selectedLineIndexes.push(index)
		}
	}

	toggleSelectAll(): void {
		if (this.oneSelected()) {
			this.unselectAll()
		} else {
			this.unselectAll()

			for (
				let lineIndex = 1;
				lineIndex < this.lines.length;
				lineIndex++
			) {
				this.selectedLineIndexes.push(lineIndex)
			}
		}
	}

	unselectAll(): void {
		this.selectedLineIndexes.splice(0, this.selectedLineIndexes.length)
	}

	onDeleteEvent(): void {
		const selectedLines: Array<LineChildTableLayoutSharedDirective> =
			new Array()

		for (const selectedLineIndex of this.selectedLineIndexes) {
			const line: LineChildTableLayoutSharedDirective | undefined =
				this.lines.get(selectedLineIndex)

			if (!line) continue

			selectedLines.push(line)
		}

		this.deleteEvent.emit(selectedLines)
	}

	@ContentChildren(LineChildTableLayoutSharedDirective)
	lines!: QueryList<LineChildTableLayoutSharedDirective>

	@Input() deleteButtonText: string | null = 'Supprimer'
	@Output() deleteEvent: EventEmitter<
		Array<LineChildTableLayoutSharedDirective>
	> = new EventEmitter()
}

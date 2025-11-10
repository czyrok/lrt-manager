import { accessSync, readFileSync, constants } from 'fs'
import { gunzipSync, strFromU8 } from 'fflate'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { SummaryGitContextProcessing } from '../context/git/summary.git.context.processing'
import { HelperPath } from '../../path/helper.path'

export class CompleteSummaryXmlGzProcessing extends Processing<
	SummaryGitContextProcessing,
	SummaryGitContextProcessing
> {
	public constructor(
		sequence: SequenceProcessing,
		private _repoLocalPath: string
	) {
		super(sequence, 'complete-summary-xml-gz', 'Completing git summary')
	}

	private get repoLocalPath(): string {
		return this._repoLocalPath
	}

	process(
		sourceValue: SummaryGitContextProcessing,
		handler: HandlerProcessing<SummaryGitContextProcessing>
	): void {
		for (const fileObject of sourceValue.summary) {
			try {
				accessSync(
					HelperPath.join(this.repoLocalPath, fileObject.filePath),
					constants.F_OK
				)
			} catch (error: unknown) {
				continue
			}

			const data: Buffer = readFileSync(
				HelperPath.join(this.repoLocalPath, fileObject.filePath),
				null
			)
			const extractedData: Uint8Array = gunzipSync(data)

			const stringConvertedExtractedData: string =
				strFromU8(extractedData)

			fileObject.fileContent = stringConvertedExtractedData
		}

		handler.next(sourceValue, true)
		handler.complete()
	}
}

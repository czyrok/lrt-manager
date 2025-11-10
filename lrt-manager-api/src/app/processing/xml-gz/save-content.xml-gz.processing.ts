import { writeFile } from 'fs'
import { gzip } from 'fflate'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { XmlContentXmlContextProcessing } from '../context/xml/xml-content.xml.context.processing'

export class SaveContentXmlGzProcessing extends Processing<
	[FilePathFsContextProcessing, XmlContentXmlContextProcessing],
	null
> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'save-content-xml-gz', 'Saving .xml.gz file')
	}

	process(
		sourceValue: [
			FilePathFsContextProcessing,
			XmlContentXmlContextProcessing
		],
		handler: HandlerProcessing<null>
	): void {
		const textEncoder: TextEncoder = new TextEncoder()
		const xmlFile: Uint8Array = textEncoder.encode(
			sourceValue[1].xmlContent
		)

		gzip(xmlFile, (error: unknown, compressedData: Uint8Array) => {
			if (error) throw error

			writeFile(sourceValue[0].filePath, compressedData, (error) => {
				if (error) throw error

				handler.next(null)
				handler.complete()
			})
		})
	}
}

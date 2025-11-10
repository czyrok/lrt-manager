import { writeFile } from 'fs'
import { gzip } from 'fflate'
import { XMLBuilder } from 'fast-xml-parser'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { XmlObjectXmlContextProcessing } from '../context/xml/xml-object.xml.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class SaveFileXmlGzProcessing extends Processing<
	[FilePathFsContextProcessing, XmlObjectXmlContextProcessing],
	null
> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'save-file-xml-gz', 'Saving .xml.gz file')
	}

	process(
		sourceValue: [
			FilePathFsContextProcessing,
			XmlObjectXmlContextProcessing
		],
		handler: HandlerProcessing<null>
	): void {
		const xmlBuilder: XMLBuilder = new XMLBuilder({
			format: true,
			preserveOrder: true,
			ignoreAttributes: false,
			attributeNamePrefix: '@@',
		})

		const stringConvertedXmlObject: string = xmlBuilder.build(
			sourceValue[1].xmlObject
		)

		const textEncoder: TextEncoder = new TextEncoder()
		const xmlFile: Uint8Array = textEncoder.encode(stringConvertedXmlObject)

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

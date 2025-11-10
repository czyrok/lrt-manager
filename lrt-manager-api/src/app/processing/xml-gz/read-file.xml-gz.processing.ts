import { accessSync, readFileSync, constants } from 'fs'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { HandlerProcessing } from '../handler/handler.processing'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { gunzipSync, strFromU8 } from 'fflate'
import { XmlContentXmlContextProcessing } from '../context/xml/xml-content.xml.context.processing'

export class ReadFileXmlGzProcessing extends Processing<
	FilePathFsContextProcessing,
	XmlContentXmlContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'read-file-xml-gz', 'Reading .xml.gz file')
	}

	async process(
		sourceValue: FilePathFsContextProcessing,
		handler: HandlerProcessing<XmlContentXmlContextProcessing>
	): Promise<void> {
		accessSync(sourceValue.filePath, constants.F_OK)

		const data: Buffer = readFileSync(sourceValue.filePath, null)
		const extractedData: Uint8Array = gunzipSync(data)

		const stringConvertedExtractedData: string = strFromU8(extractedData)

		handler.next({
			xmlContent: stringConvertedExtractedData,
		})
		handler.complete()
	}
}

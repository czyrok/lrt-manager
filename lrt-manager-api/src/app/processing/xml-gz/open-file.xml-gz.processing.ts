import { readFile, access, constants } from 'fs'
import { gunzip, strFromU8 } from 'fflate'
import { XMLParser } from 'fast-xml-parser'
import { Processing } from '../processing'
import { SequenceProcessing } from '../sequence/sequence.processing'
import { FilePathFsContextProcessing } from '../context/fs/file-path.fs.context.processing'
import { XmlObjectXmlContextProcessing } from '../context/xml/xml-object.xml.context.processing'
import { HandlerProcessing } from '../handler/handler.processing'

export class OpenFileXmlGzProcessing extends Processing<
	FilePathFsContextProcessing,
	XmlObjectXmlContextProcessing
> {
	public constructor(sequence: SequenceProcessing) {
		super(sequence, 'open-file-xml-gz', 'Opening .xml.gz file')
	}

	process(
		sourceValue: FilePathFsContextProcessing,
		handler: HandlerProcessing<XmlObjectXmlContextProcessing>
	): void {
		access(sourceValue.filePath, constants.F_OK, (error: unknown) => {
			if (error) {
				handler.skip()
				handler.complete()

				return
			}

			readFile(
				sourceValue.filePath,
				null,
				(error: unknown, data: Buffer) => {
					if (error) throw error

					gunzip(
						data,
						(error: unknown, extractedData: Uint8Array) => {
							if (error) throw error

							const stringConvertedExtractedData: string =
								strFromU8(extractedData)

							const xmlParser: XMLParser = new XMLParser({
								preserveOrder: true,
								ignoreAttributes: false,
								parseTagValue: false,
								parseAttributeValue: false,
							})

							const xmlObject: any = xmlParser.parse(
								stringConvertedExtractedData
							)

							handler.next({
								xmlObject: xmlObject,
							})
							handler.complete()
						}
					)
				}
			)
		})
	}
}

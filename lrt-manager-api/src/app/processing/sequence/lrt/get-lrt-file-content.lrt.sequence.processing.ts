import { StreamWrapperSequenceProcessing } from '../stream-wrapper/stream-wrapper.sequence.processing'
import { LrtSequenceProcessing } from './lrt.sequence.processing'
import { FilePathFsContextProcessing } from '../../context/fs/file-path.fs.context.processing'
import { CompleteFilePathLrtProcessing } from '../../lrt/complete-file-path.lrt.processing'
import { ReadFileXmlGzProcessing } from '../../xml-gz/read-file.xml-gz.processing'
import { XmlContentXmlContextProcessing } from '../../context/xml/xml-content.xml.context.processing'

export class GetLrtFileContentLrtSequenceProcessing extends LrtSequenceProcessing<
	FilePathFsContextProcessing,
	XmlContentXmlContextProcessing
> {
	public constructor(source: FilePathFsContextProcessing, author: string) {
		super(true)

		this.init({
			source: source,
			name: 'LRT-file-content-getting sequence',
			additionalInfo: {
				author: author,
			},
		})
	}

	declare(
		streamWrapper: StreamWrapperSequenceProcessing<FilePathFsContextProcessing>
	): StreamWrapperSequenceProcessing<XmlContentXmlContextProcessing> {
		return streamWrapper
			.pipe(
				new CompleteFilePathLrtProcessing(
					this,
					process.env.SBC_LOCAL_LRT_FOLDER
				)
			)
			.pipe(new ReadFileXmlGzProcessing(this))
	}
}

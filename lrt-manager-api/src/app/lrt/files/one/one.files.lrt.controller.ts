import {
	ConnectedSocket,
	Controller,
	EmitOnFail,
	EmitOnSuccess,
	MessageBody,
	NamespaceParam,
	OnMessage,
	SocketAuthObject,
	SocketResponse,
} from 'ws-lib'
import { QueueLrtService } from '../../queue/queue.lrt.service'
import { GetLrtFileContentLrtSequenceProcessing } from '../../../processing/sequence/lrt/get-lrt-file-content.lrt.sequence.processing'
import { ReadOnlyQueueLrtService } from '../../queue/read-only.queue.lrt.service'
import { StageSequenceProcessing } from '../../../processing/sequence/stage/stage.sequence.processing'
import { EventStateSequenceProcessing } from '../../../processing/sequence/state/event/event.state.sequence.processing'
import { Socket } from 'socket.io'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from '../../../processing/sequence/token/id-only.token.sequence.processing'
import { EditLrtFileContentLrtSequenceProcessing } from '../../../processing/sequence/lrt/edit-lrt-file-content.lrt.sequence.processing'
import {
	LrtFileDefinitionWithoutClientLrtContextProcessing,
	lrtFileDefinitionWithoutClientLrtContextProcessingSchema,
} from '../../../processing/context/lrt/lrt-file-definition-without-client.lrt.context.processing'
import { TokenAzureAuth } from '../../../auth/azure/token/token.azure.auth'
import { xmlContentXmlContextProcessingSchema } from '../../../processing/context/xml/xml-content.xml.context.processing'

@Controller()
export class OneFilesLrtController {
	public constructor(
		private queueLrtService: QueueLrtService,
		private readOnlyQueueLrtService: ReadOnlyQueueLrtService
	) {}

	@OnMessage({
		event: 'get-lrt-file-content',
	})
	@EmitOnFail({
		errorEvent: 'get-lrt-file-content',
	})
	getLrtFileContent(
		@NamespaceParam({ namespaceParam: 'file_name' })
		fileName: string,
		@ConnectedSocket()
		socket: Socket,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): void {
		const getLrtFileContentSequence: GetLrtFileContentLrtSequenceProcessing =
			new GetLrtFileContentLrtSequenceProcessing(
				{
					filePath: fileName,
				},
				userProfile.name
			)

		getLrtFileContentSequence
			.observeStateEvent(StageSequenceProcessing.FINISHED)
			.subscribe((event: EventStateSequenceProcessing) => {
				const socketResponse: SocketResponse = new SocketResponse({
					socket: socket,
					event: 'get-lrt-file-content',
					zodValidationSchema: xmlContentXmlContextProcessingSchema,
				})

				socketResponse.emit(event.state.data)
			})

		this.readOnlyQueueLrtService.queue.push(getLrtFileContentSequence)
	}

	@OnMessage({
		event: 'edit-lrt-file-content',
	})
	@EmitOnSuccess({
		event: 'edit-lrt-file-content',
		zodValidationSchema: idOnlyTokenSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'edit-lrt-file-content',
	})
	editLrtFileContent(
		@MessageBody({
			zodValidationSchema:
				lrtFileDefinitionWithoutClientLrtContextProcessingSchema,
		})
		lrtFileDefinition: LrtFileDefinitionWithoutClientLrtContextProcessing,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): IdOnlyTokenSequenceProcessing {
		const editLrtFileContentSequence: EditLrtFileContentLrtSequenceProcessing =
			new EditLrtFileContentLrtSequenceProcessing(
				[lrtFileDefinition, lrtFileDefinition],
				userProfile.name
			)

		this.queueLrtService.queue.push(editLrtFileContentSequence)

		return {
			tokenId: editLrtFileContentSequence.state.token.tokenId,
		}
	}
}

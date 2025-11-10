import {
	Code400HttpError,
	Code500HttpError,
	Controller,
	EmitOnFail,
	EmitOnSuccess,
	NamespaceParam,
	OnMessage,
	SocketResponse,
	ConnectedSocket,
} from 'ws-lib'
import { QueueLrtService } from '../../queue/queue.lrt.service'
import { ListSequenceProcessing } from '../../../processing/sequence/list/list.sequence.processing'
import { LrtSequenceProcessing } from '../../../processing/sequence/lrt/lrt.sequence.processing'
import { StageSequenceProcessing } from '../../../processing/sequence/stage/stage.sequence.processing'
import { EventStateSequenceProcessing } from '../../../processing/sequence/state/event/event.state.sequence.processing'
import { Socket } from 'socket.io'
import {
	StateLrtSequenceProcessing,
	stateLrtSequenceProcessingSchema,
} from '../../../processing/sequence/lrt/state/state.lrt.sequence.processing'

@Controller()
export class OneProcessingsLrtController {
	public constructor(private queueLrtService: QueueLrtService) {}

	@OnMessage({
		event: 'get-sequence-state',
	})
	@EmitOnSuccess({
		event: 'get-sequence-state',
		zodValidationSchema: stateLrtSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-sequence-state',
	})
	public getSequenceState(
		@NamespaceParam({ namespaceParam: 'sequence_id' })
		sequenceId: string,
		@ConnectedSocket() socket: Socket
	): StateLrtSequenceProcessing {
		const sequencesListObject: ListSequenceProcessing<LrtSequenceProcessing> =
			this.queueLrtService.queue.sequencesListObject

		const sequence: LrtSequenceProcessing | undefined =
			sequencesListObject.find({
				tokenId: sequenceId,
			})

		if (!sequence)
			throw new Code400HttpError(
				"Invalid sequence token, sequence doesn't exist"
			)

		sequence
			.observeStateEvent(StageSequenceProcessing.ANY)
			.subscribe((event: EventStateSequenceProcessing) => {
				const socketResponse: SocketResponse = new SocketResponse({
					socket: socket,
					event: 'get-sequence-state',
					zodValidationSchema: stateLrtSequenceProcessingSchema,
				})

				socketResponse.emit(event.state)
			})

		return sequence.state
	}

	@OnMessage({
		event: 'confirm-sequence',
	})
	@EmitOnSuccess({
		event: 'confirm-sequence',
	})
	@EmitOnFail({
		errorEvent: 'confirm-sequence',
	})
	public confirmSequence(
		@NamespaceParam({ namespaceParam: 'sequence_id' })
		sequenceId: string
	): void {
		const sequencesListObject: ListSequenceProcessing<LrtSequenceProcessing> =
			this.queueLrtService.queue.sequencesListObject

		const sequence: LrtSequenceProcessing | undefined =
			sequencesListObject.find({
				tokenId: sequenceId,
			})

		if (!sequence)
			throw new Code400HttpError(
				"Invalid sequence token, sequence doesn't exist"
			)

		if (sequence.state.stage !== StageSequenceProcessing.AWAITING_ACTION)
			throw new Code500HttpError('Sequence are not awaiting action')

		sequence.confirmSequenceChanges()
	}

	@OnMessage({
		event: 'cancel-sequence',
	})
	@EmitOnSuccess({
		event: 'cancel-sequence',
	})
	@EmitOnFail({
		errorEvent: 'cancel-sequence',
	})
	public cancelSequence(
		@NamespaceParam({ namespaceParam: 'sequence_id' })
		sequenceId: string
	): void {
		const sequencesListObject: ListSequenceProcessing<LrtSequenceProcessing> =
			this.queueLrtService.queue.sequencesListObject

		const sequence: LrtSequenceProcessing | undefined =
			sequencesListObject.find({
				tokenId: sequenceId,
			})

		if (!sequence)
			throw new Code400HttpError(
				"Invalid sequence token, sequence doesn't exist"
			)

		// TODO: déclencher l'annulation
	}
}

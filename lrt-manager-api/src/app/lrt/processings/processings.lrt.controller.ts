import {
	Code400HttpError,
	Controller,
	EmitOnFail,
	EmitOnSuccess,
	MessageBody,
	OnInitLifecycleDecoratorObject,
	OnMessage,
	SettingsDecoratorObject,
	BroadcastResponse,
} from 'ws-lib'
import { merge } from 'rxjs'
import { QueueLrtService } from '../queue/queue.lrt.service'
import { ListSequenceProcessing } from '../../processing/sequence/list/list.sequence.processing'
import { LrtSequenceProcessing } from '../../processing/sequence/lrt/lrt.sequence.processing'
import { StateSequenceProcessing } from '../../processing/sequence/state/state.sequence.processing'
import {
	TokensIdListTokenSequenceProcessing,
	tokensIdListTokenSequenceProcessingSchema,
} from '../../processing/sequence/token/tokens-id-list.token.sequence.processing'
import {
	StatesListLrtSequenceProcessing,
	statesListLrtSequenceProcessingSchema,
} from '../../processing/sequence/lrt/state/states-list.state.sequence.processing'

@Controller()
export class ProcessingsLrtController
	implements OnInitLifecycleDecoratorObject
{
	public constructor(private queueLrtService: QueueLrtService) {}

	onInit(settings: SettingsDecoratorObject): void | Promise<void> {
		const broadcastResponse: BroadcastResponse = new BroadcastResponse({
			namespace: settings.namespace,
			event: 'get-sequences-states',
			zodValidationSchema: statesListLrtSequenceProcessingSchema,
		})

		merge(
			this.queueLrtService.queue.sequenceStartingSubject,
			this.queueLrtService.queue.sequenceEndingSubject
		).subscribe(() => {
			const sequencesListObject: ListSequenceProcessing<LrtSequenceProcessing> =
				this.queueLrtService.queue.sequencesListObject

			const statesList: Array<StateSequenceProcessing> =
				sequencesListObject.sequencesList.map(
					(sequence: LrtSequenceProcessing) => sequence.state
				)

			const statesListObject: StatesListLrtSequenceProcessing = {
				statesList: statesList,
			}

			broadcastResponse.emit(statesListObject)
		})
	}

	@OnMessage({
		event: 'get-sequences-states',
	})
	@EmitOnSuccess({
		event: 'get-sequences-states',
		zodValidationSchema: statesListLrtSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-sequences-states',
	})
	public getSequencesStates(): StatesListLrtSequenceProcessing {
		const sequencesListObject: ListSequenceProcessing<LrtSequenceProcessing> =
			this.queueLrtService.queue.sequencesListObject

		const statesList: Array<StateSequenceProcessing> =
			sequencesListObject.sequencesList.map(
				(sequence: LrtSequenceProcessing) => sequence.state
			)

		const statesListObject: StatesListLrtSequenceProcessing = {
			statesList: statesList,
		}

		return statesListObject
	}

	@OnMessage({
		event: 'cancel-sequences',
	})
	@EmitOnSuccess({
		event: 'cancel-sequences',
	})
	@EmitOnFail({
		errorEvent: 'cancel-sequences',
	})
	public cancelSequences(
		@MessageBody({
			zodValidationSchema: tokensIdListTokenSequenceProcessingSchema,
		})
		sequenceTokens: TokensIdListTokenSequenceProcessing
	): void {
		for (const sequenceToken of sequenceTokens.tokensList) {
			const sequencesListObject: ListSequenceProcessing<LrtSequenceProcessing> =
				this.queueLrtService.queue.sequencesListObject

			const sequence: LrtSequenceProcessing | undefined =
				sequencesListObject.find(sequenceToken)

			if (!sequence)
				throw new Code400HttpError(
					"Invalid sequence token, sequence doesn't exist"
				)

			// TODO: enclencher l'annulation
		}
	}
}

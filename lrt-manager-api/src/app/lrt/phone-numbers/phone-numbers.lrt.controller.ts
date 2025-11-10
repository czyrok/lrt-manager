import {
	Code400HttpError,
	Controller,
	EmitOnFail,
	EmitOnSuccess,
	MessageBody,
	OnInitLifecycleDecoratorObject,
	OnMessage,
	SettingsDecoratorObject,
	SocketAuthObject,
	BroadcastResponse,
} from 'ws-lib'
import { AddLrtRoutesLrtSequenceProcessing } from '../../processing/sequence/lrt/add-lrt-routes.lrt.sequence.processing'
import { TokenAzureAuth } from '../../auth/azure/token/token.azure.auth'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from '../../processing/sequence/token/id-only.token.sequence.processing'
import { QueueLrtService } from '../queue/queue.lrt.service'
import { lrtConfiguration } from '../../../configuration/lrt.configuration'
import { SolutionLrtConfiguration } from '../configuration/solution/solution.lrt.configuration'
import { RemoveLrtRoutesLrtSequenceProcessing } from '../../processing/sequence/lrt/remove-lrt-routes.lrt.sequence.processing'
import {
	PhoneNumbersDefinitionLrtContextProcessing,
	phoneNumbersDefinitionLrtContextProcessingSchema,
} from '../../processing/context/lrt/phone-numbers-definition.lrt.context.processing'
import {
	PhoneNumbersTableLrtContextProcessing,
	phoneNumbersTableLrtContextProcessingSchema,
} from '../../processing/context/lrt/phone-numbers-table.lrt.context.processing'
import { SequencesCacheLrtService } from '../sequences-cache/sequences-cache.lrt.service'
import { ListPhoneNumbersLrtSequenceProcessing } from '../../processing/sequence/lrt/list-phone-numbers.lrt.sequence.processing'
import {
	PhoneNumbersLrtContextProcessing,
	phoneNumbersLrtContextProcessingSchema,
} from '../../processing/context/lrt/phone-numbers.lrt.context.processing'

@Controller()
export class PhoneNumbersLrtController
	implements OnInitLifecycleDecoratorObject
{
	private _listPhoneNumbersSequence: ListPhoneNumbersLrtSequenceProcessing =
		new ListPhoneNumbersLrtSequenceProcessing()

	public constructor(
		private queueLrtService: QueueLrtService,
		private sequencesCacheLrtService: SequencesCacheLrtService
	) {}

	private get listPhoneNumbersSequence(): ListPhoneNumbersLrtSequenceProcessing {
		return this._listPhoneNumbersSequence
	}

	onInit(settings: SettingsDecoratorObject): void {
		const broadcastResponse: BroadcastResponse = new BroadcastResponse({
			namespace: settings.namespace,
			event: 'get-phone-numbers',
			zodValidationSchema: phoneNumbersTableLrtContextProcessingSchema,
		})

		this.sequencesCacheLrtService.cacheHandler
			.observeSequenceDataUpdate(this.listPhoneNumbersSequence)
			.subscribe(
				(phoneNumbersTable: PhoneNumbersTableLrtContextProcessing) => {
					//broadcastResponse.emit(phoneNumbersTable)
				}
			)
	}

	@OnMessage({
		event: 'get-phone-numbers',
	})
	@EmitOnSuccess({
		event: 'get-phone-numbers',
		zodValidationSchema: phoneNumbersTableLrtContextProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-phone-numbers',
	})
	public async getPhoneNumbers(): Promise<PhoneNumbersTableLrtContextProcessing> {
		const data = await this.sequencesCacheLrtService.cacheHandler.get(
			this.listPhoneNumbersSequence
		)

		return {
			phoneNumbersTable: data.phoneNumbersTable.slice(0, 15),
		}
	}

	@OnMessage({
		event: 'add-phone-numbers',
	})
	@EmitOnSuccess({
		event: 'add-phone-numbers',
		zodValidationSchema: idOnlyTokenSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'add-phone-numbers',
	})
	public addPhoneNumbers(
		@MessageBody({
			zodValidationSchema:
				phoneNumbersDefinitionLrtContextProcessingSchema,
		})
		phoneNumbersDefinition: PhoneNumbersDefinitionLrtContextProcessing,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): IdOnlyTokenSequenceProcessing {
		const lrtSolution: SolutionLrtConfiguration | undefined =
			lrtConfiguration.lrtSolutions.find(
				(solution: SolutionLrtConfiguration) =>
					solution.lrtSolutionName ===
					phoneNumbersDefinition.lrtSolutionName
			)

		if (!lrtSolution)
			throw new Code400HttpError("LRT solution provided didn't exist")

		const addLrtRoutesSequence: AddLrtRoutesLrtSequenceProcessing =
			new AddLrtRoutesLrtSequenceProcessing(
				[lrtSolution, phoneNumbersDefinition, phoneNumbersDefinition],
				userProfile.name,
				phoneNumbersDefinition.lrtSolutionName
			)

		this.queueLrtService.queue.push(addLrtRoutesSequence)

		return {
			tokenId: addLrtRoutesSequence.state.token.tokenId,
		}
	}

	@OnMessage({
		event: 'remove-phone-numbers',
	})
	@EmitOnSuccess({
		event: 'remove-phone-numbers',
		zodValidationSchema: idOnlyTokenSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'remove-phone-numbers',
	})
	public removePhoneNumbers(
		@MessageBody({
			zodValidationSchema: phoneNumbersLrtContextProcessingSchema,
		})
		phoneNumbers: PhoneNumbersLrtContextProcessing,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): IdOnlyTokenSequenceProcessing {
		const removeLrtRoutesSequence: RemoveLrtRoutesLrtSequenceProcessing =
			new RemoveLrtRoutesLrtSequenceProcessing(
				phoneNumbers,
				userProfile.name
			)

		this.queueLrtService.queue.push(removeLrtRoutesSequence)

		return {
			tokenId: removeLrtRoutesSequence.state.token.tokenId,
		}
	}
}

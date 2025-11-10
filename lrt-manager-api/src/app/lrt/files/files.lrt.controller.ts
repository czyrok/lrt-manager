import {
	Code400HttpError,
	Controller,
	EmitOnFail,
	EmitOnSuccess,
	MessageBody,
	OnMessage,
	SocketAuthObject,
	OnInitLifecycleDecoratorObject,
	BroadcastResponse,
	SettingsDecoratorObject,
	ConnectedSocket,
	SocketResponse,
} from 'ws-lib'
import { ListLrtFilesLrtSequenceProcessing } from '../../processing/sequence/lrt/list-lrt-files.lrt.sequence.processing'
import { SequencesCacheLrtService } from '../sequences-cache/sequences-cache.lrt.service'
import { QueueLrtService } from '../queue/queue.lrt.service'
import {
	LrtFilesTableLrtContextProcessing,
	lrtFilesTableLrtContextProcessingSchema,
} from '../../processing/context/lrt/lrt-files-table.lrt.context.processing'
import {
	IdOnlyTokenSequenceProcessing,
	idOnlyTokenSequenceProcessingSchema,
} from '../../processing/sequence/token/id-only.token.sequence.processing'
import { TokenAzureAuth } from '../../auth/azure/token/token.azure.auth'
import {
	LrtFileDefinitionLrtContextProcessing,
	lrtFileDefinitionLrtContextProcessingSchema,
} from '../../processing/context/lrt/lrt-file-definition.lrt.context.processing'
import { lrtConfiguration } from '../../../configuration/lrt.configuration'
import { AddLrtFileLrtSequenceProcessing } from '../../processing/sequence/lrt/add-lrt-file.lrt.sequence.processing'
import { LrtFileLrtContextProcessing } from '../../processing/context/lrt/lrt-file.lrt.context.processing'
import {
	LrtFilesArrayWithoutRegExpLrtContextProcessing,
	lrtFilesArrayWithoutRegExpLrtContextProcessingSchema,
} from '../../processing/context/lrt/lrt-files-array-without-reg-exp.lrt.context.processing'
import { RemoveLrtFilesLrtSequenceProcessing } from '../../processing/sequence/lrt/remove-lrt-files.lrt.sequence.processing'
import {
	LrtSolutionNameLrtContextProcessing,
	lrtSolutionNameLrtContextProcessingSchema,
} from '../../processing/context/lrt/lrt-solution-name.lrt.context.processing'
import { SolutionLrtConfiguration } from '../configuration/solution/solution.lrt.configuration'
import { Socket } from 'socket.io'
import {
	LrtFileWithoutRegExpLrtContextProcessing,
	lrtFileWithoutRegExpLrtContextProcessingSchema,
} from '../../processing/context/lrt/lrt-file-without-regexp.lrt.context.processing'
import { StageSequenceProcessing } from '../../processing/sequence/stage/stage.sequence.processing'
import { EventStateSequenceProcessing } from '../../processing/sequence/state/event/event.state.sequence.processing'
import { ReadOnlyQueueLrtService } from '../queue/read-only.queue.lrt.service'
import { GetTemplateLrtFileContentLrtSequenceProcessing } from '../../processing/sequence/lrt/get-template-lrt-file-content.lrt.sequence.processing'
import { xmlContentXmlContextProcessingSchema } from '../../processing/context/xml/xml-content.xml.context.processing'

@Controller()
export class FilesLrtController implements OnInitLifecycleDecoratorObject {
	private _listLrtFilesSequence: ListLrtFilesLrtSequenceProcessing =
		new ListLrtFilesLrtSequenceProcessing()

	public constructor(
		private queueLrtService: QueueLrtService,
		private readOnlyQueueLrtService: ReadOnlyQueueLrtService,
		private sequencesCacheLrtService: SequencesCacheLrtService
	) {}

	private get listLrtFilesSequence(): ListLrtFilesLrtSequenceProcessing {
		return this._listLrtFilesSequence
	}

	onInit(settings: SettingsDecoratorObject): void {
		const broadcastResponse: BroadcastResponse = new BroadcastResponse({
			namespace: settings.namespace,
			event: 'get-phone-numbers',
			zodValidationSchema: lrtFilesTableLrtContextProcessingSchema,
		})

		this.sequencesCacheLrtService.cacheHandler
			.observeSequenceDataUpdate(this.listLrtFilesSequence)
			.subscribe((lrtFilesTable: LrtFilesTableLrtContextProcessing) => {
				broadcastResponse.emit(lrtFilesTable)
			})
	}

	@OnMessage({
		event: 'get-lrt-files',
	})
	@EmitOnSuccess({
		event: 'get-lrt-files',
		zodValidationSchema: lrtFilesTableLrtContextProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-lrt-files',
	})
	public async getLrtFiles(): Promise<LrtFilesTableLrtContextProcessing> {
		return await this.sequencesCacheLrtService.cacheHandler.get(
			this.listLrtFilesSequence
		)
	}

	@OnMessage({
		event: 'get-lrt-file-templates',
	})
	@EmitOnSuccess({
		event: 'get-lrt-file-templates',
		zodValidationSchema:
			lrtFilesArrayWithoutRegExpLrtContextProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-lrt-file-templates',
	})
	getLrtFileTemplates(
		@MessageBody({
			zodValidationSchema: lrtSolutionNameLrtContextProcessingSchema,
		})
		lrtSolutionName: LrtSolutionNameLrtContextProcessing
	): LrtFilesArrayWithoutRegExpLrtContextProcessing {
		const lrtSolution: SolutionLrtConfiguration | undefined =
			lrtConfiguration.lrtSolutions.find(
				(lrtSolution: SolutionLrtConfiguration) =>
					lrtSolution.lrtSolutionName ===
					lrtSolutionName.lrtSolutionName
			)

		if (!lrtSolution)
			throw new Code400HttpError("LRT solution provided didn't exist")

		const lrtFilesArray: LrtFilesArrayWithoutRegExpLrtContextProcessing = {
			lrtFilesArray: lrtSolution.lrtFilesArray,
		}

		return lrtFilesArray
	}

	@OnMessage({
		event: 'get-lrt-file-template-content',
	})
	@EmitOnFail({
		errorEvent: 'get-lrt-file-template-content',
	})
	getLrtFileTemplateContent(
		@MessageBody({
			zodValidationSchema: lrtFileWithoutRegExpLrtContextProcessingSchema,
		})
		lrtFile: LrtFileWithoutRegExpLrtContextProcessing,
		@ConnectedSocket()
		socket: Socket,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): void {
		const getTemplateLrtFileContentSequence: GetTemplateLrtFileContentLrtSequenceProcessing =
			new GetTemplateLrtFileContentLrtSequenceProcessing(
				lrtFile,
				userProfile.name
			)

		getTemplateLrtFileContentSequence
			.observeStateEvent(StageSequenceProcessing.FINISHED)
			.subscribe((event: EventStateSequenceProcessing) => {
				const socketResponse: SocketResponse = new SocketResponse({
					socket: socket,
					event: 'get-lrt-file-template-content',
					zodValidationSchema: xmlContentXmlContextProcessingSchema,
				})

				socketResponse.emit(event.state.data)
			})

		this.readOnlyQueueLrtService.queue.push(
			getTemplateLrtFileContentSequence
		)
	}

	@OnMessage({
		event: 'add-lrt-file',
	})
	@EmitOnSuccess({
		event: 'add-lrt-file',
		zodValidationSchema: idOnlyTokenSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'add-lrt-file',
	})
	addLrtFile(
		@MessageBody({
			zodValidationSchema: lrtFileDefinitionLrtContextProcessingSchema,
		})
		lrtFileDefinition: LrtFileDefinitionLrtContextProcessing,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): IdOnlyTokenSequenceProcessing {
		let lrtFileOfLrtFileDefinition:
			| LrtFileLrtContextProcessing
			| undefined = undefined
		let solutionOfLrtFileDefinition:
			| LrtSolutionNameLrtContextProcessing
			| undefined = undefined

		for (const solution of lrtConfiguration.lrtSolutions) {
			for (const lrtFile of solution.lrtFilesArray) {
				if (lrtFile.filePath === lrtFileDefinition.filePath) {
					lrtFileOfLrtFileDefinition = lrtFile
					solutionOfLrtFileDefinition = solution
				}
			}
		}

		if (!lrtFileOfLrtFileDefinition || !solutionOfLrtFileDefinition)
			throw new Code400HttpError(
				"LRT file template provided didn't exist"
			)

		const addLrtRoutesSequence: AddLrtFileLrtSequenceProcessing =
			new AddLrtFileLrtSequenceProcessing(
				[
					lrtFileDefinition,
					{
						lrtFilesArray: [lrtFileOfLrtFileDefinition],
					},
					lrtFileDefinition,
				],
				userProfile.name,
				solutionOfLrtFileDefinition.lrtSolutionName
			)

		this.queueLrtService.queue.push(addLrtRoutesSequence)

		return {
			tokenId: addLrtRoutesSequence.state.token.tokenId,
		}
	}

	@OnMessage({
		event: 'remove-lrt-files',
	})
	@EmitOnSuccess({
		event: 'remove-lrt-files',
		zodValidationSchema: idOnlyTokenSequenceProcessingSchema,
	})
	@EmitOnFail({
		errorEvent: 'remove-lrt-files',
	})
	removeLrtFiles(
		@MessageBody({
			zodValidationSchema:
				lrtFilesArrayWithoutRegExpLrtContextProcessingSchema,
		})
		lrtFilesArray: LrtFilesArrayWithoutRegExpLrtContextProcessing,
		@SocketAuthObject({ authObjectParam: 'profile' })
		userProfile: TokenAzureAuth
	): IdOnlyTokenSequenceProcessing {
		const removeLrtFilessSequence: RemoveLrtFilesLrtSequenceProcessing =
			new RemoveLrtFilesLrtSequenceProcessing(
				lrtFilesArray,
				userProfile.name
			)

		this.queueLrtService.queue.push(removeLrtFilessSequence)

		return {
			tokenId: removeLrtFilessSequence.state.token.tokenId,
		}
	}
}

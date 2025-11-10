import { z } from 'zod'

export enum StageSequenceProcessing {
	WAITING = 'Waiting',
	IN_PROGRESS = 'InProgress',
	AWAITING_ACTION = 'AwaitingAction',
	FINISHED = 'Finished',
	ERROR = 'Error',
	ANY = 'Any',
}

export const stageSequenceProcessingSchema = z.nativeEnum(
	StageSequenceProcessing
)

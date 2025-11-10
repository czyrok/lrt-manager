import { z } from 'zod'

export enum StageProcessing {
	WAITING = 'Waiting',
	IN_PROGRESS = 'InProgress',
	FINISHED = 'Finished',
	ERROR = 'Error',
}

export const stageProcessingSchema = z.nativeEnum(StageProcessing)

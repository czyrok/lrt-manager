import { StageSequenceProcessing } from '../../stage/stage.sequence.processing'
import { StateSequenceProcessing } from '../state.sequence.processing'

export class EventStateSequenceProcessing extends Event {
	public constructor(
		private _state: StateSequenceProcessing,
		overrideStageForEventType?: StageSequenceProcessing
	) {
		super(
			EventStateSequenceProcessing.buildEventType(
				overrideStageForEventType
					? overrideStageForEventType
					: _state.stage
			)
		)
	}

	public get state(): StateSequenceProcessing {
		return this._state
	}

	public static buildEventType(
		sequenceStage: StageSequenceProcessing
	): string {
		return `sequence-${sequenceStage}`
	}
}

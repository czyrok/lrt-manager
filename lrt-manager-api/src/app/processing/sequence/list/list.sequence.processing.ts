import { SequenceProcessing } from '../sequence.processing'
import { StageSequenceProcessing } from '../stage/stage.sequence.processing'
import { IdOnlyTokenSequenceProcessing } from '../token/id-only.token.sequence.processing'

export class ListSequenceProcessing<TSequence extends SequenceProcessing> {
	private _sequencesList: Array<TSequence> = new Array()

	public get sequencesList(): Array<TSequence> {
		return this._sequencesList
	}

	public find(
		sequenceTokenId: IdOnlyTokenSequenceProcessing
	): TSequence | undefined {
		for (const sequence of this.sequencesList) {
			if (sequence.state.token.tokenId === sequenceTokenId.tokenId)
				return sequence
		}
	}

	public update(sequence?: TSequence): void {
		if (sequence) {
			const alreadExist: boolean = this.find(sequence.state.token)
				? true
				: false

			if (!alreadExist) this.sequencesList.push(sequence)
		}

		for (
			let sequenceIndex = 0;
			sequenceIndex < this.sequencesList.length;
			sequenceIndex++
		) {
			const sequence: SequenceProcessing =
				this.sequencesList[sequenceIndex]

			if (sequence.state.stage === StageSequenceProcessing.FINISHED) {
				this.sequencesList.splice(sequenceIndex, 1)

				sequenceIndex--
			}
		}
	}
}

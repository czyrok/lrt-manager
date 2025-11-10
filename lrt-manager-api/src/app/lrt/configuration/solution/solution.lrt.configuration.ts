import { LrtFilesArrayLrtContextProcessing } from '../../../processing/context/lrt/lrt-files-array.lrt.context.processing'
import { LrtSolutionNameLrtContextProcessing } from '../../../processing/context/lrt/lrt-solution-name.lrt.context.processing'

export type SolutionLrtConfiguration = LrtSolutionNameLrtContextProcessing &
	LrtFilesArrayLrtContextProcessing

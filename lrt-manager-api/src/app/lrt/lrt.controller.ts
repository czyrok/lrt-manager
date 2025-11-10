import { Controller, EmitOnFail, EmitOnSuccess, OnMessage } from 'ws-lib'
import { lrtConfiguration } from '../../configuration/lrt.configuration'
import {
	LrtSolutionsArrayTypeLrt,
	lrtSolutionsArrayTypeLrtSchema,
} from './type/lrt-solutions-array.type.lrt'

@Controller()
export class LrtController {
	@OnMessage({
		event: 'get-lrt-solutions',
	})
	@EmitOnSuccess({
		event: 'get-lrt-solutions',
		zodValidationSchema: lrtSolutionsArrayTypeLrtSchema,
	})
	@EmitOnFail({
		errorEvent: 'get-lrt-solutions',
	})
	getLrtSolutions(): LrtSolutionsArrayTypeLrt {
		const solutionsArray: LrtSolutionsArrayTypeLrt = {
			lrtSolutionsArray: new Array(),
		}

		for (const solution of lrtConfiguration.lrtSolutions) {
			solutionsArray.lrtSolutionsArray.push(solution.lrtSolutionName)
		}

		return solutionsArray
	}
}

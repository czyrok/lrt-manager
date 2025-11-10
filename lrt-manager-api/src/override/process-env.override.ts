import { MyProcessEnv } from '../process-env/my.process-env'

declare global {
	namespace NodeJS {
		interface ProcessEnv extends MyProcessEnv {}
	}
}

export {}

import { z } from 'zod'
import { App, HttpError } from 'ws-lib'
import { init, captureException } from '@sentry/node'
import { MyProcessEnv, myProcessEnvSchema } from '../process-env/my.process-env'
import { MainModule } from './main/main.module'

async function run(): Promise<void> {
	const parsedProcessEnv: z.SafeParseReturnType<MyProcessEnv, MyProcessEnv> =
		myProcessEnvSchema.safeParse(process.env)

	if (!parsedProcessEnv.success) throw parsedProcessEnv.error

	process.env = {
		...process.env,
		...parsedProcessEnv.data,
	}

	init({
		dsn: process.env.SENTRY_DSN,
	})

	const app: App = new App({
		socketIoOptions: {
			transports: ['websocket'],
		},
		port: parseInt(process.env.APP_PORT),
	})

	app.build(MainModule)
	app.run()

	app.getHttpErrorStream().subscribe((httpError: HttpError) => {
		captureException(httpError)
	})
}

run().catch((error: unknown) => {
	console.log(error)
})

/*
const parsedProcessEnv: z.SafeParseReturnType<MyProcessEnv, MyProcessEnv> =
	myProcessEnvSchema.safeParse(process.env)

if (!parsedProcessEnv.success) throw parsedProcessEnv.error

process.env = {
	...process.env,
	...parsedProcessEnv.data,
}

let config: LrtFilesArrayLrtContextProcessing = {
	lrtFilesArray: [
		{
			filePath: 'from[$TRIGRAM]PRUC01IPO1-GRP-OIP.xml.gz',
			lrtRegExp: '!^.*$!sip:\\0@OpenIPTouch-GRP!',
		},
		{
			filePath: 'from[$TRIGRAM]PRUC01IPO1-GRP-JAG.xml.gz',
			lrtRegExp: '!^.*$!sip:\\0@SBC-Jaguar-GRP!',
		},
	],
}

import { QueueProcessing } from './processing/queue/queue.processing'
import { SynchronizeUsingGitSbcSequenceProcessing } from './processing/sequence/sbc/synchronize-using-git.sbc.sequence.processing'
import { StageSequenceProcessing } from './processing/sequence/stage/stage.sequence.processing'
import { LrtFilesArrayLrtContextProcessing } from './processing/context/lrt/lrt-files-array.lrt.context.processing'
import { RemoveLrtRoutesSbcSequenceProcessing } from './processing/sequence/sbc/remove-lrt-routes.sbc.sequence.processing'
import { AddLrtRoutesSbcSequenceProcessing } from './processing/sequence/sbc/add-lrt-routes.sbc.sequence.processing'

let seq = new AddLrtRoutesSbcSequenceProcessing(
	[
		config,
		{
			clientTrigram: 'ACS',
		},
		{
			phoneNumbers: [
				'0783694844848454645113541523ttt',
				'0783694844848454645113541523aaa',
			],
		},
	],
	'Dylan'
)
let seq3 = new RemoveLrtRoutesSbcSequenceProcessing(
	[
		config,
		{
			clientTrigram: 'ACS',
		},
		{
			phoneNumbers: [
				'0783694844848454645113541523ttt',
				'0783694844848454645113541523aaa',
			],
		},
	],
	'Dylan'
)

let seq2 = new SynchronizeUsingGitSbcSequenceProcessing()
let queue = new QueueProcessing()

seq3.observeStateEvent(StageSequenceProcessing.FINISHED).subscribe((val) => {
	console.log('FINNNNN ', val.state.data)
})

queue.push(seq3) */

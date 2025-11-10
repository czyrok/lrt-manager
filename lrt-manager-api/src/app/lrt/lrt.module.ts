import { Module } from 'ws-lib'
import { AzureAuthMiddleware } from '../auth/azure/azure.auth.middleware'
import { PhoneNumbersLrtModule } from './phone-numbers/phone-numbers.lrt.module'
import { FilesLrtModule } from './files/files.lrt.module'
import { ProcessingsLrtModule } from './processings/processings.lrt.module'
import { SynchronizationLrtModule } from './synchronization/synchronization.lrt.module'
import { QueueLrtService } from './queue/queue.lrt.service'
import { ReadOnlyQueueLrtService } from './queue/read-only.queue.lrt.service'
import { SequencesCacheLrtService } from './sequences-cache/sequences-cache.lrt.service'
import { LrtController } from './lrt.controller'

@Module({
	scope: 'lrt',
	declaration: LrtController,
	middlewares: [AzureAuthMiddleware],
	providers: [
		QueueLrtService,
		ReadOnlyQueueLrtService,
		SequencesCacheLrtService,
	],
	childModules: [
		PhoneNumbersLrtModule,
		FilesLrtModule,
		ProcessingsLrtModule,
		SynchronizationLrtModule,
	],
})
export class LrtModule {}

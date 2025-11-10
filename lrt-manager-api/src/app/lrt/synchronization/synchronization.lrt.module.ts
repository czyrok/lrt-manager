import { Module } from 'ws-lib'
import { SynchronizationLrtController } from './synchronization.lrt.controller'

@Module({
	scope: 'synchronization',
	declaration: SynchronizationLrtController,
})
export class SynchronizationLrtModule {}

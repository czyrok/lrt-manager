import { Module } from 'ws-lib'
import { ProcessingsLrtController } from './processings.lrt.controller'
import { OneProcessingsLrtModule } from './one/one.processings.lrt.module'

@Module({
	scope: 'processings',
	declaration: ProcessingsLrtController,
	childModules: [OneProcessingsLrtModule],
})
export class ProcessingsLrtModule {}

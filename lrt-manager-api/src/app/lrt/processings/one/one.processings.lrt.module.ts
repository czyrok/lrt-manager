import { Module } from 'ws-lib'
import { OneProcessingsLrtController } from './one.processings.lrt.controller'

@Module({
	scope: ':sequence_id',
	declaration: OneProcessingsLrtController,
})
export class OneProcessingsLrtModule {}

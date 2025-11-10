import { Module } from 'ws-lib'
import { OneFilesLrtController } from './one.files.lrt.controller'

@Module({
	scope: ':file_name',
	declaration: OneFilesLrtController,
})
export class OneFilesLrtModule {}

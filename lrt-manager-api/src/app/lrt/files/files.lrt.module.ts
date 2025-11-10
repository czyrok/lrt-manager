import { Module } from 'ws-lib'
import { FilesLrtController } from './files.lrt.controller'
import { OneFilesLrtModule } from './one/one.file.lrt.module'

@Module({
	scope: 'files',
	declaration: FilesLrtController,
	childModules: [OneFilesLrtModule],
})
export class FilesLrtModule {}

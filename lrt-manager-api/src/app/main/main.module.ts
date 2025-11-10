import { Module } from 'ws-lib'
import { LrtModule } from '../lrt/lrt.module'

@Module({
	childModules: [LrtModule],
})
export class MainModule {}

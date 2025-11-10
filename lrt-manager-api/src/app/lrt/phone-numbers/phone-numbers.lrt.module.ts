import { Module } from 'ws-lib'
import { PhoneNumbersLrtController } from './phone-numbers.lrt.controller'

@Module({
	scope: 'phone-numbers',
	declaration: PhoneNumbersLrtController,
})
export class PhoneNumbersLrtModule {}

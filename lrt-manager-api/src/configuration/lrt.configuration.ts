import { LrtConfiguration } from '../app/lrt/configuration/lrt.configuration'

export const lrtConfiguration: LrtConfiguration = {
	lrtSolutions: [
		{
			lrtSolutionName: 'UCaaS',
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
		},
	],
}

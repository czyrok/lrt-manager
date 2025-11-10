export interface RouteLrtProcessing {
	route: [
		{
			user: [
				{
					'#text': string
				}
			]
			':@': {
				'@_type': 'string'
			}
		},
		{
			next: [
				{
					'#text': string
				}
			]
			':@': {
				'@_type': 'regex'
			}
		}
	]
}

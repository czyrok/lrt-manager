import { verifyAzureToken } from 'azure-ad-jwt-lite'
import { Socket } from 'socket.io'
import {
	Code400HttpError,
	Code401HttpError,
	ConnectedSocket,
	Middleware,
	Use,
} from 'ws-lib'
import { TokenAzureAuth, tokenAzureAuthSchema } from './token/token.azure.auth'
import { SafeParseReturnType } from 'zod'

@Middleware()
export class AzureAuthMiddleware {
	@Use()
	public async use(@ConnectedSocket() socket: Socket): Promise<void> {
		const bearerToken = socket.handshake.auth.bearer

		if (!bearerToken) throw new Code401HttpError('User not connected')

		const decodedBearerToken: unknown = await verifyAzureToken(
			bearerToken,
			{
				discoveryUrl: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}/discovery/keys?appid=${process.env.AZURE_CLIENT_ID}`,
			}
		)

		const parsedBearerToken: SafeParseReturnType<
			TokenAzureAuth,
			TokenAzureAuth
		> = tokenAzureAuthSchema.safeParse(decodedBearerToken)

		if (parsedBearerToken.success) {
			socket.handshake.auth.profile = parsedBearerToken.data
		} else {
			throw new Code400HttpError('Invalid authentification token')
		}
	}
}

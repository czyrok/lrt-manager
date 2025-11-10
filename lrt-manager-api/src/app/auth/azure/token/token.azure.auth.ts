import { z } from 'zod'

export const tokenAzureAuthSchema = z.object({
	aud: z.literal(process.env.AZURE_CLIENT_ID),
	name: z.string(),
	preferred_username: z.string(),
})

export type TokenAzureAuth = z.infer<typeof tokenAzureAuthSchema>

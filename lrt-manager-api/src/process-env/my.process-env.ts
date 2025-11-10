import { z } from 'zod'
import { HelperPath } from '../app/path/helper.path'

export const myProcessEnvSchema = z.object({
	APP_PORT: z.string(),
	SBC_TEMPLATE_LRT_FOLDER: z.string().transform((value: string) => {
		return HelperPath.join(process.cwd(), 'src', value)
	}),
	SBC_LOCAL_LRT_FOLDER: z.string().transform((value: string) => {
		return HelperPath.join(process.cwd(), value)
	}),
	SBC_REMOTE_LRT_FOLDER: z.string(),
	SBC_SFTP_HOST_1: z.string(),
	SBC_SFTP_USERNAME_1: z.string(),
	SBC_SFTP_PASSWORD_1: z.string(),
	SBC_SFTP_HOST_2: z.string(),
	SBC_SFTP_USERNAME_2: z.string(),
	SBC_SFTP_PASSWORD_2: z.string(),
	LRT_FILES_GIT_REPO_BRANCH: z.string(),
	LRT_FILES_GIT_REPO_URL: z.string(),
	LRT_FILES_GIT_REPO_SSH_KEY_FILE: z.string().transform((value: string) => {
		return HelperPath.join(process.cwd(), value)
	}),
	AZURE_CLIENT_ID: z.string(),
	AZURE_TENANT_ID: z.string(),
	SENTRY_DSN: z.string(),
})

export type MyProcessEnv = z.infer<typeof myProcessEnvSchema>

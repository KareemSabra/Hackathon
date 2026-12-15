import { z } from 'zod/v4'

export const envSchema = z.object({
	NODE_ENV: z.string(),
	PORT: z.preprocess((val) => Number(val), z.number().int().positive()),
	APP_KEY: z.string(),
	APP_URL: z.string(),
	APP_NAME: z.string(),
	DATABASE_URL: z.string(),
	REDIS_URL: z.string(),
	REDIS_CONNECTION: z.string(),
	LOGGER_LEVEL: z.string(),
	MAX_REQUESTS_COUNT: z.preprocess((val) => Number(val), z.number().int().positive()),
	REQUEST_INTERVAL_MS: z.preprocess((val) => Number(val), z.number().int().positive()),
	// CEQUENS_TOKEN: z.string(),
	// IMAGEKIT_PUBLIC_KEY: z.string(),
	// IMAGEKIT_PRIVATE_KEY: z.string(),
	// IMAGEKIT_URL_ENDPOINT: z.string(),
	// Cloudinary is optional: without it, uploads are stored on the local disk (see AttachmentsServices)
	CLOUDINARY_CLOUD_NAME: z.string().optional(),
	CLOUDINARY_API_KEY: z.string().optional(),
	CLOUDINARY_API_SECRET: z.string().optional(),
	// CLOUDINARY_API_ENVIRONMENT_VARIABLE: z.string(),
	RESEND_API_KEY: z.string(),
	VERIFICATION_DAYS: z.preprocess((val) => Number(val), z.number().int().positive()),
	SENDER_EMAIL: z.string(),
	SENDER_NAME: z.string(),
	FRONTEND_URL: z.string().default('http://localhost:3001'),
	// Vercel AI Gateway: the assistant chat is disabled without a key
	AI_GATEWAY_API_KEY: z.string().optional(),
	AI_MODEL: z.string().default('nvidia/nemotron-3.5-lightning-free'),
})

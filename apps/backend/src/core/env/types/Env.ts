import type { z } from 'zod/v4'

import type { envSchema } from '@/schemas/envSchema'

export type Env = z.infer<typeof envSchema>

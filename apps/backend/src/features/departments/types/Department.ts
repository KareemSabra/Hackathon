import type { PlainDepartment } from './PlainDepartment'

import type { User } from '@/features/users/types/User'

export type Department = PlainDepartment & {
	head?: User | null
}

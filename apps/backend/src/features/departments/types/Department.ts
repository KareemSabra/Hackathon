import type { PlainDepartment } from './PlainDepartment'

import type { DepartmentHead } from '@/features/departmentHeads/types/DepartmentHead'
import type { User } from '@/features/users/types/User'

export type Department = PlainDepartment & {
	head?: User | null
	heads?: (DepartmentHead & { user?: User | null })[]
}

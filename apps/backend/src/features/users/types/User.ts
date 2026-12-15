import type { PlainUser } from './PlainUser'

import type { Attachment } from '@/features/attachments/types/Attachment'
import type { DepartmentHead } from '@/features/departmentHeads/types/DepartmentHead'
import type { Department } from '@/features/departments/types/Department'
import type { Role } from '@/features/roles/types/Role'

export type User = PlainUser & {
	role?: Role
	department?: Department | null
	attachments?: Attachment[]
	headOfDepartments?: DepartmentHead[]
}

import type { AccessLevel } from '../enums/AccessLevel'

import type { User } from '@/features/users/types/User'

/** Who the authenticated user is, for scoping every query to what they may see. */
export type AccessContext = {
	user: User
	level: AccessLevel
	/** Super admins (roles with full access) see and edit everything. */
	isFullAccess: boolean
	/** Departments the user is the head (HOD) of. */
	headedDepartmentIds: string[]
	/** The Head of Technology approves or declines requests waiting for tech review. */
	isTechHead: boolean
	/** Technology staff who are not the head: they only see requests in the technology statuses. */
	isTech: boolean
}

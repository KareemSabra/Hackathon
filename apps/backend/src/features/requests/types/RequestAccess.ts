import type { User } from '@/features/users/types/User'

export type RequestAccess = {
	user: User
	/** Roles with full access (e.g. Super Admin) can view every submitted request. */
	isFullAccess: boolean
	/** Departments the user is the head (HOD) of. */
	headedDepartmentIds: string[]
	/** The Head of Technology approves or declines requests waiting for tech review. */
	isTechHead: boolean
	/** Technology staff who are not the head: they only see requests in the technology statuses. */
	isTech: boolean
}

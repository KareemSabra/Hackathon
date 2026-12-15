import type { User } from '../../types/User'

import { env } from '@/core/env'
import type { SerializerContext } from '@/core/serializer/types/SerializerContext'
import AccessService from '@/features/access/services/AccessService'
import { AttachmentReferenceType } from '@/features/attachments/enums/AttachmentReferenceType'
import AttachmentsSerializer from '@/features/attachments/serializers/dashboard/AttachmentsSerializer'
import DepartmentsSerializer from '@/features/departments/serializers/dashboard/DepartmentsSerializer'
import RolesSerializer from '@/features/roles/serializers/dashboard/RolesSerializer'
import { convertTime } from '@/helpers'

export default class UsersSerializer {
	constructor(protected context: SerializerContext) {}

	private verificationDays: number = env.variables.VERIFICATION_DAYS
	private verificationPeriod: number = convertTime(this.verificationDays, 'days', 'milliseconds')

	async summary(user: User | null) {
		if (!user) return null

		const requireVerification: boolean =
			user.verifiedAt === null && new Date(user.createdAt) < new Date(Date.now() - this.verificationPeriod)

		const avatar = user.attachments?.find(
			(attachment) => attachment.referenceType === AttachmentReferenceType.Avatars
		)

		return {
			id: user.id,
			full_name: user.fullName,
			email: user.email,
			username: user.username,
			phone: user.phone,
			avatar: avatar ? await new AttachmentsSerializer(this.context).summary(avatar) : null,
			require_verification: requireVerification,
			role: await new RolesSerializer(this.context).summary(user.role ?? null),
			gender: this.context.localize('users', user.gender),
			is_active: user.isActive,
			is_verified: user.verifiedAt !== null,
			can_activate: !user.isActive,
			can_deactivate: user.isActive,
			job_title: user.jobTitle,
			department: await new DepartmentsSerializer(this.context).summary(user.department ?? null),
			access_level: AccessService.levelOf(user),
			is_hod: (user.headOfDepartments ?? []).length > 0,
			head_department_ids: (user.headOfDepartments ?? []).map((head) => head.departmentId),
		}
	}

	async brief(user: User | null) {
		if (!user) return null

		const requireVerification: boolean =
			user.verifiedAt === null && new Date(user.createdAt) < new Date(Date.now() - this.verificationPeriod)

		const avatar = user.attachments?.find(
			(attachment) => attachment.referenceType === AttachmentReferenceType.Avatars
		)

		return {
			id: user.id,
			full_name: user.fullName,
			email: user.email,
			username: user.username,
			phone: user.phone,
			avatar: avatar ? await new AttachmentsSerializer(this.context).summary(avatar) : null,
			require_verification: requireVerification,
			is_verified: user.verifiedAt !== null,
			is_active: user.isActive,
			gender: this.context.localize('users', user.gender),
			role: await new RolesSerializer(this.context).summary(user.role ?? null),
			job_title: user.jobTitle,
			department: await new DepartmentsSerializer(this.context).summary(user.department ?? null),
			access_level: AccessService.levelOf(user),
			is_hod: (user.headOfDepartments ?? []).length > 0,
			head_department_ids: (user.headOfDepartments ?? []).map((head) => head.departmentId),
			created_at: user.createdAt,
			updated_at: user.updatedAt,
			is_editable: true,
			is_deletable: true,
			can_activate: !user.isActive,
			can_deactivate: user.isActive,
		}
	}

	async full(user: User | null) {
		if (!user) return null

		const requireVerification: boolean =
			user.verifiedAt === null && new Date(user.createdAt) < new Date(Date.now() - this.verificationPeriod)

		const avatar = user.attachments?.find(
			(attachment) => attachment.referenceType === AttachmentReferenceType.Avatars
		)

		return {
			id: user.id,
			full_name: user.fullName,
			email: user.email,
			username: user.username,
			phone: user.phone,
			avatar: avatar ? await new AttachmentsSerializer(this.context).summary(avatar) : null,
			gender: this.context.localize('users', user.gender),
			is_verified: user.verifiedAt !== null,
			is_active: user.isActive,
			require_verification: requireVerification,
			role: await new RolesSerializer(this.context).summary(user.role ?? null),
			job_title: user.jobTitle,
			department: await new DepartmentsSerializer(this.context).summary(user.department ?? null),
			access_level: AccessService.levelOf(user),
			is_hod: (user.headOfDepartments ?? []).length > 0,
			head_department_ids: (user.headOfDepartments ?? []).map((head) => head.departmentId),
			created_at: user.createdAt,
			updated_at: user.updatedAt,
			is_editable: true,
			is_deletable: true,
			can_activate: !user.isActive,
			can_deactivate: user.isActive,
		}
	}

	async upserted(user: User | null) {
		if (!user) return null

		const requireVerification: boolean =
			user.verifiedAt === null && new Date(user.createdAt) < new Date(Date.now() - this.verificationPeriod)

		return {
			id: user.id,
			full_name: user.fullName,
			email: user.email,
			username: user.username,
			phone: user.phone,
			gender: user.gender,
			is_verified: user.verifiedAt !== null,
			is_active: user.isActive,
			require_verification: requireVerification,
			role_id: user.roleId,
			job_title: user.jobTitle,
			department_id: user.departmentId,
			created_at: user.createdAt,
			updated_at: user.updatedAt,
		}
	}
}

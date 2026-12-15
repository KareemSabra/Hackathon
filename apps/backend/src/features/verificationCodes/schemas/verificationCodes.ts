import { relations } from 'drizzle-orm'
import { boolean, pgEnum, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

import { VerificationCodePurpose } from '../enums/VerificationCodePurpose'

import { serialPrimaryColumn, timestampsColumns } from '@/core/drizzle/columns'
import { users } from '@/features/users/schemas/users'

export const verificationCodePurposeEnum = pgEnum('verification_code_purpose', VerificationCodePurpose)
export const userTypeEnum = pgEnum('user_type', ['user', 'student'])

// User verification codes
export const verificationCodes = pgTable('verification_codes', {
	...serialPrimaryColumn,
	userId: uuid()
		.references(() => users.id)
		.notNull(),	
	code: varchar().notNull(),
	purpose: verificationCodePurposeEnum().notNull(),
	isUsed: boolean().default(false),
	usedAt: timestamp({ withTimezone: true }),
	expiresAt: timestamp({ withTimezone: true }).notNull(),
	...timestampsColumns,
})

export const verificationCodesRelations = relations(verificationCodes, ({ one }) => ({
	user: one(users, {
		fields: [verificationCodes.userId],
		references: [users.id],
	}),
}))


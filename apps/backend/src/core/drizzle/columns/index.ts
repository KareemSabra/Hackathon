import { timestamp, serial, uuid } from 'drizzle-orm/pg-core'
import { uuidv7 } from 'uuidv7'

export const uuidPrimaryColumn = {
	id: uuid()
		.primaryKey()
		.$defaultFn(() => uuidv7()),
}

export const serialPrimaryColumn = {
	id: serial().primaryKey(),
}

export const timestampsColumns = {
	createdAt: timestamp({ withTimezone: true, mode: 'date', precision: 0 }).defaultNow().notNull(),
	updatedAt: timestamp({ withTimezone: true, mode: 'date', precision: 0 }),
	deletedAt: timestamp({ withTimezone: true, mode: 'date', precision: 0 }),
}

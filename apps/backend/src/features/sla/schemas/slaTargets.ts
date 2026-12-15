import { integer, pgTable, unique } from 'drizzle-orm/pg-core'

import { slaStageEnum } from './slaEnums'

import { timestampsColumns, uuidPrimaryColumn } from '@/core/drizzle/columns'
import { businessImpactEnum } from '@/features/requests/schemas/requestEnums'

/** Target response time, in business minutes, per stage and business impact. */
export const slaTargets = pgTable(
	'sla_targets',
	{
		...uuidPrimaryColumn,
		stage: slaStageEnum().notNull(),
		businessImpact: businessImpactEnum().notNull(),
		targetMinutes: integer().notNull(),
		...timestampsColumns,
	},
	(table) => [unique('sla_targets_stage_impact_unique').on(table.stage, table.businessImpact)]
)

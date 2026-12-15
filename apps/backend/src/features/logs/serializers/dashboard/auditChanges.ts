export type AuditChangeValue = string | number | boolean | null

export type AuditChange = {
	field: string
	from: AuditChangeValue
	to: AuditChangeValue
}

const HIDDEN_FIELDS = new Set(['password', 'created_at', 'updated_at', 'deleted_at', 'id'])

const SUBJECT_KEYS: Record<string, string[]> = {
	user: ['fullName', 'email'],
	role: ['title'],
	department: ['name'],
	request: ['code', 'title'],
	request_comment: ['body'],
	role_permission: ['title'],
}

function snakeCase(key: string): string {
	return key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
}

function isHidden(key: string): boolean {
	const snake = snakeCase(key)
	return HIDDEN_FIELDS.has(snake) || snake.endsWith('_id')
}

function presentScalar(value: unknown): AuditChangeValue | undefined {
	if (value === undefined) return undefined
	if (value === null) return null
	if (typeof value === 'boolean' || typeof value === 'number') return value
	if (value instanceof Date) return value.toISOString()
	if (typeof value === 'string') {
		const trimmed = value.trim()
		if (!trimmed) return null
		return trimmed.length > 300 ? `${trimmed.slice(0, 300)}…` : trimmed
	}
	return undefined
}

export function asRecord(value: unknown): Record<string, unknown> | null {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return null

	const record: Record<string, unknown> = {}
	for (const [key, entry] of Object.entries(value)) {
		record[key] = entry
	}
	return record
}

function scalars(record: Record<string, unknown> | null): Map<string, AuditChangeValue> {
	const values = new Map<string, AuditChangeValue>()
	if (!record) return values

	for (const [key, raw] of Object.entries(record)) {
		if (isHidden(key)) continue
		const value = presentScalar(raw)
		if (value === undefined) continue
		values.set(snakeCase(key), value)
	}

	return values
}

export function subjectOf(referenceType: string | null, record: Record<string, unknown> | null): string | null {
	if (!record || !referenceType) return null

	const keys = SUBJECT_KEYS[referenceType] ?? ['title', 'name', 'fullName', 'code']

	for (const key of keys) {
		const direct = presentScalar(record[key])
		const snake = presentScalar(record[snakeCase(key)])
		const value = typeof direct === 'string' ? direct : snake
		if (typeof value === 'string') return value
	}

	return null
}

export function buildChanges(
	action: string | null,
	oldRecord: Record<string, unknown> | null,
	newRecord: Record<string, unknown> | null
): AuditChange[] {
	const previous = scalars(oldRecord)
	const next = scalars(newRecord)
	const fields = [...new Set([...previous.keys(), ...next.keys()])].sort()
	const changes: AuditChange[] = []

	for (const field of fields) {
		const from = previous.has(field) ? (previous.get(field) ?? null) : null
		const to = next.has(field) ? (next.get(field) ?? null) : null
		if (from === to) continue
		if (action === 'create' && (to === null || to === '')) continue
		if (action === 'delete' && (from === null || from === '')) continue
		changes.push({ field, from, to })
		if (changes.length === 40) break
	}

	return changes
}

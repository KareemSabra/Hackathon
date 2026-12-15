import type { Meta } from './Meta'

export type PaginatedResults<T> = {
	meta: Meta
	data: T[]
}

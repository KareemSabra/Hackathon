import type { PaginatedResults } from '../drizzle/types/PaginatedResults'

import type { SerializerContext } from './types/SerializerContext'

type SerializerClass = new (context: SerializerContext) => any

export default class Serializer {
	constructor(protected context: SerializerContext) {}

	public async serializeOne<V extends SerializerClass, S extends keyof InstanceType<V>>(
		serializer: V,
		schema: S,
		data: Parameters<InstanceType<V>[S]>[0]
	): Promise<Awaited<ReturnType<InstanceType<V>[S]>>> {
		const finalSerializer = await new serializer(this.context)[schema](data)

		return finalSerializer
	}

	public async serializeMany<V extends SerializerClass, S extends keyof InstanceType<V>>(
		serializer: V,
		schema: S,
		data: Parameters<InstanceType<V>[S]>[0][]
	): Promise<Awaited<ReturnType<InstanceType<V>[S]>>[]> {
		const finalSerializer = await Promise.all(data.map(async (item) => new serializer(this.context)[schema](item)))

		return finalSerializer
	}

	public async serializePaginated<V extends SerializerClass, S extends keyof InstanceType<V>>(
		serializer: V,
		schema: S,
		data: PaginatedResults<Parameters<InstanceType<V>[S]>[0]>
	): Promise<{
			meta: PaginatedResults<Parameters<InstanceType<V>[S]>[0]>['meta']
			data: Awaited<ReturnType<InstanceType<V>[S]>>[]
		}> {
		const finalSerializer = await Promise.all(
			data.data.map(async (item) => new serializer(this.context)[schema](item))
		)

		return {
			meta: data.meta,
			data: finalSerializer,
		}
	}
}

import { randomUUIDv7 } from 'bun'

import crypto from 'node:crypto'

import type { EncryptionOptions } from './types/EncryptionOptions'

export default class Encryption {
	constructor({ secretKey, algorithm }: EncryptionOptions = {}) {
		this.secretKey = secretKey ?? process.env.APP_KEY ?? randomUUIDv7()
		this.algorithm = algorithm ?? 'aes-256-cbc'
	}

	protected secretKey: string
	protected algorithm: string

	public async encrypt(data: unknown, options?: EncryptionOptions): Promise<string> {
		const secretKey = options?.secretKey ?? this.secretKey
		const algorithm = options?.algorithm ?? this.algorithm

		const key = crypto.createHash('sha512').update(secretKey).digest('hex').substring(0, 32)
		const iv = crypto.randomBytes(16)

		const cipher = crypto.createCipheriv(algorithm, key, iv)
		let encrypted = cipher.update(JSON.stringify(data), 'utf-8', 'hex')
		encrypted += cipher.final('hex')

		return iv.toString('hex') + encrypted
	}

	public async decrypt(data: string, options?: EncryptionOptions): Promise<unknown> {
		const secretKey = options?.secretKey ?? this.secretKey
		const algorithm = options?.algorithm ?? this.algorithm

		const key = crypto.createHash('sha512').update(secretKey).digest('hex').substring(0, 32)

		const inputIV = data.slice(0, 32)
		const encrypted = data.slice(32)
		const decipher = crypto.createDecipheriv(algorithm, key, Buffer.from(inputIV, 'hex'))
		let decrypted = decipher.update(encrypted, 'hex', 'utf-8')
		decrypted += decipher.final('utf-8')

		return JSON.parse(decrypted)
	}
}

export const encryption = new Encryption()

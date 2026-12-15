import { customAlphabet } from 'nanoid'

export type GenerateTokenOptions = {
	alphabet?: string
	length?: number
}
export default async function generateToken(options: GenerateTokenOptions = {}): Promise<string> {
	const alphabet = options.alphabet ?? '0123456789abcdefghijklmnopqrstuvwxyz'
	const length = options.length ?? 64

	const nanoid = customAlphabet(alphabet, length)
	const token = nanoid()
	return token
}

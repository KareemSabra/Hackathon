import { customAlphabet } from 'nanoid'

type generateNanoID = { alphabet?: string; defaultSize?: number }

type GenerateOTPOptions = { alphabet?: string; defaultSize?: number }

export default class Utilities {
	/**
	 * Generates a random NanoID using the specified alphabet and size.
	 * @param options - The options for generating the NanoID.
	 * @returns The generated NanoID.
	 * @example
	 * const nanoID = Utilities.generateNanoID({
	 *   alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
	 *   defaultSize: 10
	 * });
	 */
	public static generateNanoID({
		alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
		defaultSize = 10,
	}: generateNanoID): string {
		const nanoid = customAlphabet(alphabet, defaultSize)
		const otp = nanoid()
		return otp
	}

	/**
	 * Generates a One-Time Password (OTP) using the specified alphabet and size.
	 * @param options - The options for generating the OTP.
	 * @returns The generated OTP.
	 * @example
	 * const otp = Utilities.generateOTP({ alphabet: '0123456789ABCDEF', defaultSize: 8 });
	 * console.log(otp); // Output: "2A5C9B1D"
	 */
	public static generateOTP({ alphabet = '0123456789', defaultSize = 6 }: GenerateOTPOptions): string {
		const otp = this.generateNanoID({ alphabet, defaultSize })
		return otp
	}

	public static boolean(value: unknown): boolean | undefined {
		if (value === 'true' || value === 1 || value === true) {
			return true
		}

		if (value === 'false' || value === 0 || value === false) {
			return false
		}
	}

	public static isUUID(value: string): boolean {
		return /^[\dA-Fa-f]{8}(?:-[\dA-Fa-f]{4}){3}-[\dA-Fa-f]{12}$/.test(value)
	}
}

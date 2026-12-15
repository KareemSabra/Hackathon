export default class VerificationCodesService {
	/**
	 * Generates a random OTP (One-Time Password).
	 * In production, the OTP will be a 6-digit number.
	 * In development, the OTP will be '000000'.
	 *
	 * @returns A promise that resolves to a string representing the generated OTP.
	 */
	public static async generate(): Promise<string> {
		let code = ''

		for (let i = 0; i < 6; i++) {
			const randomDigit = Math.floor(Math.random() * 10)
			code += randomDigit.toString()
		}

		return code
	}

	// public static async sendOTP(otp: string, phone: string): Promise<string> {
	// 	// Send OTP
	// 	const options = {
	// 		method: 'POST',
	// 		headers: {
	// 			'accept': 'application/json',
	// 			'content-type': 'application/json',
	// 			'Authorization': `Bearer ${env.variables.CEQUENS_TOKEN}`,
	// 		},
	// 		body: JSON.stringify({
	// 			senderName: 'My Coursat',
	// 			messageType: 'text',
	// 			shortURL: false,
	// 			recipients: phone,
	// 			messageText: `Your My Coursat verification code is ${otp}. Please use this code to complete your process. Do not share it with anyone. Thank you!`,
	// 		}),
	// 	}

	// 	fetch('https://apis.cequens.com/sms/v1/messages', options)
	// 		.then((response) => response.json())
	// 		.then((response) => {
	// 			logger.success(response)
	// 		})
	// 		.catch((error) => {
	// 			logger.error(error)
	// 		})

	// 	return otp
	// }
}

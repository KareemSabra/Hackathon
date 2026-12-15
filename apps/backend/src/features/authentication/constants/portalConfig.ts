export const portalConfig = {
	/** Only emails with this domain can sign up to the portal. */
	emailDomain: '@yourparts.com',
	/** How long the email verification link stays valid. */
	verificationLinkTTLHours: 24,
	/** Minimum time between two verification emails for the same user. */
	resendCooldownSeconds: 60,
	/** Frontend route that receives the verification link. */
	verifyPath: '/verify',
	/** How long the reset password link stays valid. */
	resetPasswordLinkTTLMinutes: 30,
	/** Frontend route that receives the reset password link. */
	resetPasswordPath: '/reset-password',
} as const

import { Elysia } from 'elysia'

import AuthenticationController from '../controllers/dashboard/AuthenticationController'

export const authenticationRoutes = new Elysia({ prefix: '/auth' })
	.post('/login', AuthenticationController.login)
	.post('/logout', AuthenticationController.logout)
	.post('/refresh', AuthenticationController.refreshToken)
	.post('/check', AuthenticationController.check)
	.post('/forgot_password', AuthenticationController.forgotPassword)
	.post('/forgot_password/verify', AuthenticationController.verifyForgotPassword)
	.post('/forgot_password/reset', AuthenticationController.resetPassword)

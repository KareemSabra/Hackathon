import { Elysia } from 'elysia'

import AuthenticationController from '../controllers/dashboard/AuthenticationController'

import DepartmentsController from '@/features/departments/controllers/dashboard/DepartmentsController'

export const authenticationRoutes = new Elysia({ prefix: '/auth' })
	.get('/departments', DepartmentsController.publicIndex)
	.post('/register', AuthenticationController.register)
	.post('/verify_link', AuthenticationController.verifyLink)
	.post('/set_password', AuthenticationController.setPassword)
	.post('/login', AuthenticationController.login)
	.post('/logout', AuthenticationController.logout)
	.post('/refresh', AuthenticationController.refreshToken)
	.post('/check', AuthenticationController.check)
	.post('/forgot_password', AuthenticationController.forgotPassword)
	.post('/forgot_password/verify_link', AuthenticationController.verifyResetPasswordLink)
	.post('/forgot_password/reset', AuthenticationController.resetPassword)

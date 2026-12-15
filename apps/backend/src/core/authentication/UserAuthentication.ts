import type { DBQueryConfig } from 'drizzle-orm'
import { eq } from 'drizzle-orm'
import { DateTime } from 'luxon'

import database from '../database'
import BadRequestException from '../exceptions/classes/BadRequestException'
import UnauthorizedException from '../exceptions/classes/UnauthorizedException'

import generateToken from './functions/generateToken'
import type { AuthenticationContext } from './types/AuthenticationContext'
import type { AuthenticationOptions } from './types/AuthenticationOption'
import type { CachedToken } from './types/CachedToken'
import type { LoginOption } from './types/LoginOption'
import type { Token } from './types/Token'

import { authConfig } from '@/config/authConfig'
import Redis from '@/core/redis'
import type { Role } from '@/features/roles/types/Role'
import Users from '@/features/users/repositories/Users'
import { users } from '@/features/users/schemas/users'
import type { User } from '@/features/users/types/User'

type GetUserOptions = {
    preload?: DBQueryConfig['with']
    extras?: Record<string, unknown>
}

export default class UserAuthentication {
    constructor(protected context: AuthenticationContext) {}

    // ----------------------------------------------------------------------------------------------------
    // MARK: Login
    // ----------------------------------------------------------------------------------------------------
    public async login(
        identifier: string,
        password: string,
        { columns = authConfig.users.loginColumns, preload, rememberMe }: LoginOption<typeof users> = {}
    ): Promise<{ user: User; token: Token }> {
        const user = await Users.findByAny(columns, identifier, {
            preload,
        })

        if (!user) {
            throw new BadRequestException({
                message: this.context.i18n.t('auth.Invalid_Credentials'),
                error: undefined,
            })
        }

        const token = await this.authenticate(user, password, {
            expireIn: rememberMe ? authConfig.users.persistentTokenTTL : authConfig.users.accessTokenTTL,
        })

        if (!token) {
            throw new BadRequestException({
                message: this.context.i18n.t('auth.Invalid_Credentials'),
                error: undefined,
            })
        }

        return {
            user,
            token,
        }
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Authenticate
    // ----------------------------------------------------------------------------------------------------
    public async authenticate(
        user: User,
        password: string,
        { name = authConfig.users.tokenName, expireIn = authConfig.users.accessTokenTTL }: AuthenticationOptions = {}
    ): Promise<Token | undefined> {
        // Portal users have no password until they verify their email and create it
        if (!user.password || !user.verifiedAt) {
            throw new BadRequestException({
                message: this.context.i18n.t('auth.Account_Not_Verified_Message'),
                error: undefined,
            })
        }

        const isValidPassword = await Bun.password.verify(password, user.password)

        if (!isValidPassword) {
            throw new BadRequestException({
                message: this.context.i18n.t('auth.Invalid_Credentials'),
                error: undefined,
            })
        }

        const token = await generateToken()
        const hashedToken = Bun.hash(token)

        await Redis.set(
            `${authConfig.users.tokenStorageKey}:${hashedToken}`,
            JSON.stringify({
                id: user.id,
                access_token: token,
                is_refreshed: false,
                name,
            }),
            'EX',
            expireIn
        )

        return {
            type: authConfig.users.tokenType,
            access_token: token,
            expires_at: DateTime.local().plus({ seconds: expireIn }).toISO(),
            expires_in: expireIn,
        }
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Passwordless Authentication
    // ----------------------------------------------------------------------------------------------------
    public async passwordlessAuth(
        user: User,
        { name = authConfig.users.tokenName, expireIn = authConfig.users.accessTokenTTL }: AuthenticationOptions = {}
    ): Promise<Token | undefined> {
        const token = await generateToken()
        const hashedToken = Bun.hash(token)

        await Redis.set(
            `${authConfig.users.tokenStorageKey}:${hashedToken}`,
            JSON.stringify({
                id: user.id,
                access_token: token,
                is_refreshed: false,
                name,
            }),
            'EX',
            expireIn
        )

        return {
            type: authConfig.users.tokenType,
            access_token: token,
            expires_at: DateTime.local().plus({ seconds: expireIn }).toISO(),
            expires_in: expireIn,
        }
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Revoke Current Token
    // ----------------------------------------------------------------------------------------------------
    public async revoke(): Promise<boolean> {
        const token = this.context.bearer

        if (token) {
            const hashedToken = Bun.hash(token)
            const isExist = await Redis.exists(`${authConfig.users.tokenStorageKey}:${hashedToken}`)

            if (!isExist) {
                throw new BadRequestException({
                    message: this.context.i18n.t('auth.Token_Not_Exist'),
                    error: undefined,
                })
            }

            await Redis.del(`${authConfig.users.tokenStorageKey}:${hashedToken}`)
            return true
        } else {
            throw new UnauthorizedException({
                message: this.context.i18n.t('auth.Unauthorized_Logout_Message'),
                error: undefined,
            })
        }
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Revoke All Tokens
    // ----------------------------------------------------------------------------------------------------
    public async revokeAll(): Promise<boolean> {
        const token = this.context.bearer

        if (token) {
            const hashedToken = Bun.hash(token)
            const tokenData = await Redis.get(`${authConfig.users.tokenStorageKey}:${hashedToken}`)

            if (tokenData) {
                const parsedCachedToken: CachedToken = JSON.parse(tokenData)
                const user = await database.query.users.findFirst({
                    where: eq(users.id, parsedCachedToken.id),
                })

                if (user) {
                    const tokens = await Redis.keys(`${authConfig.users.tokenStorageKey}:${Bun.hash('*')}`)

                    if (tokens.length > 0) {
                        await Redis.del(tokens)
                        return true
                    }
                }
            }
        }

        return false
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Refresh Token
    // ----------------------------------------------------------------------------------------------------
    public async refreshToken(): Promise<Token | undefined> {
        const token = this.context.bearer

        if (!token) {
            throw new UnauthorizedException({
                message: this.context.i18n.t('auth.Unauthorized_User_Message'),
                error: undefined,
            })
        }

        const user = await this.getUser()

        if (!user) {
            throw new UnauthorizedException({
                message: this.context.i18n.t('auth.Unauthorized_User_Message'),
                error: undefined,
            })
        }

        const newToken = await generateToken()
        const hashedNewToken = Bun.hash(newToken)

        await Redis.set(
            `${authConfig.users.tokenStorageKey}:${hashedNewToken}`,
            JSON.stringify({
                id: user.id,
                access_token: newToken,
                is_refreshed: true,
                name: authConfig.users.tokenName,
            }),
            'EX',
            authConfig.users.persistentTokenTTL
        )

        return {
            type: authConfig.users.tokenType,
            access_token: newToken,
            expires_at: DateTime.local().plus({ seconds: authConfig.users.persistentTokenTTL }).toISO(),
            expires_in: authConfig.users.persistentTokenTTL,
        }
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Check If User Authenticated
    // ----------------------------------------------------------------------------------------------------
    public async check(): Promise<boolean> {
        const token = this.context.bearer

        if (token) {
            const hashedToken = Bun.hash(token)
            const tokenData = await Redis.get(`${authConfig.users.tokenStorageKey}:${hashedToken}`)
            const userId = tokenData ? JSON.parse(tokenData).id : null
            const isUserExist = await Users.exists(userId)

            return isUserExist
        }

        return false
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Get User
    // ----------------------------------------------------------------------------------------------------
    public async getUser({ preload }: GetUserOptions = {}): Promise<User | null> {
        const token = this.context.bearer

        if (!token) {
            throw new UnauthorizedException({
                message: this.context.i18n.t('auth.No_Token_Provided_Message'),
                error: undefined,
            })
        }

        const hashedToken = Bun.hash(token)
        const tokenData = await Redis.get(`${authConfig.users.tokenStorageKey}:${hashedToken}`)

        if (!tokenData) {
            throw new BadRequestException({
                message: this.context.i18n.t('auth.Invalid_Or_Expired_Token_Message'),
                error: undefined,
            })
        }

        const parsedCachedToken: CachedToken = JSON.parse(tokenData)
        const user: User | null = await Users.find(parsedCachedToken.id, { preload })

        if (!user) {
            return null
        }
        return user
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Check if the user is authenticated
    // ----------------------------------------------------------------------------------------------------
    public get isAuthenticated(): Promise<boolean> {
        return this.check()
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Get the user id
    // ----------------------------------------------------------------------------------------------------
    public get userId(): Promise<string> {
        return (async () => {
            const user = await this.getUser()

            if (!user)
                throw new UnauthorizedException({
                    message: this.context.i18n.t('auth.Unauthorized_User_Message'),
                    error: undefined,
                })

            return user.id
        })()
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Get user role
    // ----------------------------------------------------------------------------------------------------
    public async getUserRole(): Promise<Role | null> {
        const user = await this.getUser({
            preload: {
                role: {
                    with: {
                        rolePermissions: {
                            with: { permission: true },
                        },
                    },
                },
            },
        })
        return user?.role || null
    }

    // ----------------------------------------------------------------------------------------------------
    // MARK: Check If User Has Permission
    // ----------------------------------------------------------------------------------------------------
    public async authorize(permission: string): Promise<boolean> {
        const userRole = await this.getUserRole()

        if (!userRole) return false

        if (userRole.hasFullAccess) return true

        return userRole.rolePermissions?.some((p) => p.permission?.key === permission) ?? false
    }
}

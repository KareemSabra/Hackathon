import { verificationCodes } from '../schemas/verificationCodes'

import BaseRepository from '@/core/drizzle/BaseRepository'

export default class VerificationCodes extends BaseRepository {
  static table = verificationCodes
}

/** Only emails with this domain can sign up to the portal (mirrors the backend rule). */
export const COMPANY_EMAIL_DOMAIN = "@yourparts.com"

/** Mirrors the backend password rule (userRegexPatterns.password). */
export const PASSWORD_REGEX =
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!"#$%&()*,.:<>?@^_{|}])[\w!"#$%&()*,.:<>?@^{|}]{8,32}$/

/** How long the emailed verification link stays valid (mirrors the backend). */
export const VERIFICATION_LINK_TTL_HOURS = 24

/** How long the emailed reset password link stays valid (mirrors the backend). */
export const RESET_PASSWORD_LINK_TTL_MINUTES = 30

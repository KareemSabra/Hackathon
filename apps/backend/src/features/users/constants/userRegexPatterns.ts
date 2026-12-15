export const userRegexPatterns = {
	identifier: /^[\w+.@-]{4,}$/,
	email: /^[\w.-]{3,}@[\d.A-Za-z-]+\.[A-Za-z]{2,}$/,
	phoneWithCountryCode: /^\+[1-9]\d{1,14}$/,
	phoneWithoutCountryCode: /^\d{1,14}$/,
	username: /^[\w.-]+$/,
	password: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!"#$%&()*,.:<>?@^_{|}])[\w!"#$%&()*,.:<>?@^{|}]{8,32}$/,
	fullName: /^[A-Za-zء-ي]{2,100}(?: [A-Za-zء-ي]+)*$/,
}

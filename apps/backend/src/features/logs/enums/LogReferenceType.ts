// Keep the order in sync with the database enum (values are appended by migrations).
export enum LogReferenceType {
	User = 'user',
	Role = 'role',
	RolePermission = 'role_permission',
	Department = 'department',
	Request = 'request',
	RequestComment = 'request_comment',
}

/**
 * The three access levels of the dashboard, from widest to narrowest:
 * - SuperAdmin: a role with full access; sees and edits everything.
 * - DepartmentHead: heads one or more departments (`department_heads`); sees the data of those departments.
 * - User: everyone else; sees only their own data.
 */
export enum AccessLevel {
	SuperAdmin = 'super_admin',
	DepartmentHead = 'department_head',
	User = 'user',
}

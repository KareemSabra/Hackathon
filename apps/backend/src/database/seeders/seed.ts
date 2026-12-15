import DepartmentHeadsSeeder from '@/features/departmentHeads/seeders/DepartmentHeadsSeeder'
import DepartmentsSeeder from '@/features/departments/seeders/DepartmentsSeeder'
import PermissionsSeeder from '@/features/permissions/seeders/PermissionsSeeder'
import RequestsSeeder from '@/features/requests/seeders/RequestsSeeder'
import RolesSeeder from '@/features/roles/seeders/RolesSeeder'
import SlaBackfillSeeder from '@/features/sla/seeders/SlaBackfillSeeder'
import SlaSeeder from '@/features/sla/seeders/SlaSeeder'
import UsersSeeder from '@/features/users/seeders/UsersSeeder'

export default async function seed(seeders: string[] = []) {
	for (const seeder of seeders) {
		switch (seeder) {
			case 'departments': {
				await DepartmentsSeeder.seed()
				break
			}
			case 'roles': {
				await RolesSeeder.seed()
				break
			}
			case 'users': {
				await UsersSeeder.seed()
				break
			}
			case 'permissions': {
				await PermissionsSeeder.seed()
				break
			}
			case 'department_heads': {
				await DepartmentHeadsSeeder.seed()
				break
			}
			case 'requests_demo': {
				await RequestsSeeder.seed()
				break
			}
			case 'sla': {
				await SlaSeeder.seed()
				break
			}
			case 'sla_backfill': {
				await SlaBackfillSeeder.seed()
				break
			}
			default: {
				throw new Error(`Seeder ${seeder} not found!`)
			}
		}
	}
}

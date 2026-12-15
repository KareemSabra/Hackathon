import { camelCase, capitalCase, pascalCase, snakeCase } from 'change-case'

type GeneratePermissionTemplateParams = {
	permissionName: string
	feature: string
}

export function generatePermissionTemplate({ permissionName, feature }: GeneratePermissionTemplateParams): string {
	return `
        import { PermissionGroups } from '@/features/permissions/enums/PermissionGroups'

        export const ${camelCase(permissionName)}Permissions = [
            {
		        key: 'show_${snakeCase(feature)}',
		        feature: PermissionGroups.${pascalCase(feature)},
		        title: {
			            en: 'Show ${capitalCase(feature)}',
			            ar: 'عرض ${capitalCase(feature)}',
		        },
	        },
            {
                key: 'create_${snakeCase(feature)}',
                feature: PermissionGroups.${pascalCase(feature)},
                title: {
                    en: 'Create ${capitalCase(feature)}',
                    ar: 'إنشاء ${capitalCase(feature)}',
                },
            },
            {
                key: 'update_${snakeCase(feature)}',
                feature: PermissionGroups.${pascalCase(feature)},
                title: {
                    en: 'Update ${capitalCase(feature)}',
                    ar: 'تعديل ${capitalCase(feature)}',
                },
            },
            {
                key: 'delete_${snakeCase(feature)}',
                feature: PermissionGroups.${pascalCase(feature)},
                title: {
                    en: 'Delete ${capitalCase(feature)}',
                    ar: 'حذف ${capitalCase(feature)}',
                },
            },
        ]
    `
}

type GeneratePolicyTemplateParams = {
	className: string
	feature: boolean
}

export function generatePolicyTemplate({ className, feature }: GeneratePolicyTemplateParams) {
	if (feature) {
		return `
        // import type { HTTPContext } from '@/core/http/types/HTTPContext'

        export default class ${className} {
            public async canList(): Promise<boolean> {
                // Add your code here
            }
            public async canShow(): Promise<boolean> {
                // Add your code here
            }
            public async canCreate(): Promise<boolean> {
                // Add your code here
            }
            public async canUpdate(): Promise<boolean> {
                // Add your code here
            }
            public async canDelete(): Promise<boolean> {
                // Add your code here
            }
        }
        `
	} else {
		return `
        // import type { HTTPContext } from '@/core/http/types/HTTPContext'

        export default class ${className} {
            // Add your code here
        }
        `
	}
}

import { camelCase } from 'change-case'
import pluralize from 'pluralize'

type GenerateValidatorTemplateParams = {
	className: string
	modelName: string
	isPrimaryKeyUUID: boolean
}
export function generateValidatorTemplate({ className, modelName, isPrimaryKeyUUID }: GenerateValidatorTemplateParams) {
	return `
        import { camelCase } from 'change-case'
        import { z } from 'zod/v4'

		import { ${camelCase(modelName)}Columns } from '../../schemas/${camelCase(pluralize(modelName))}'
		import type { Plain${modelName} } from '../../types/Plain${modelName}'
        
        import { OrderBy } from '@/core/database/enums/OrderBy'
        import type { ValidatorContext } from '@/core/validator/types/ValidatorContext'

        export default class ${className} {
            constructor(protected context: ValidatorContext) {}
            
            list() {
                return z.object({
                    sort_by: z.string()
                        .toLowerCase()
                        .transform((value) => camelCase(value) as keyof Plain${modelName})
                        .refine((value) =>
                            ${camelCase(modelName)}Columns.includes(value)
                        )
                        .optional(),
                    order_by: z.enum(OrderBy).optional(),
                    page: z.preprocess((val) => Number(val), z.number().int().positive()).optional(),
                    per_page: z.preprocess((val) => Number(val), z.number().int().positive().min(1)).optional(),
                    search: z.string().min(1).max(255).optional(),
                })
            }
            
            show() {
                return z.object({
                    ${isPrimaryKeyUUID ? 'id: z.uuidv7()' : 'id: z.string().transform((val) => Number(val))'},
                })
            }
            
            create() {
                return z.object({
                    // Add your code here
                })
            }
        
            update() {
                return z.object({
                    // Add your code here
                })
            }
        }
        `
}

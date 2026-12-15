export function generateMiddlewareTemplate(className: string) {
	return `
        //  import type { HTTPContext } from '@/core/http/types/HTTPContext'

        export default class ${className} {
            public static async handle() {
                // Add your code here
            }
        }
        `
}

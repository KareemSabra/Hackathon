type GenerateServiceTemplateParams = {
	className: string
}
export function generateServiceTemplate({ className }: GenerateServiceTemplateParams) {
	return `
        export default class ${className} {
            // Add your code here
        }
        `
}

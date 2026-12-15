type GenerateTypeTemplateParams = {
	typeName: string
}
export function generateTypeTemplate({ typeName }: GenerateTypeTemplateParams): string {
	return `
        export type ${typeName} = {
            // Add your type here
    	}
    `
}

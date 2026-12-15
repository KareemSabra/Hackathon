type GenerateEnumTemplateParams = {
	enumName: string
}
export function generateEnumTemplate({ enumName }: GenerateEnumTemplateParams): string {
	return `
        export enum ${enumName} {
            // Add your enum here
    	}
    `
}

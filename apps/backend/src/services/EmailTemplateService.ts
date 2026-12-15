import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { logger } from '@/core/logger'

export interface TemplateVariables {
	[key: string]: string | number | boolean | undefined
}

export default class EmailTemplateService {
	private static templateCache = new Map<string, string>()

	/**
	 * Load and compile an email template with variables
	 */
	public static async loadTemplate(templateName: string, variables: TemplateVariables = {}): Promise<string> {
		try {
			// Get template content (with caching)
			const templateContent = await this.getTemplateContent(templateName)

			// Replace variables in template
			return this.compileTemplate(templateContent, variables)
		} catch (error) {
			logger.error(`Failed to load email template: ${templateName}`, error)
			throw new Error(`Email template not found: ${templateName}`)
		}
	}

	/**
	 * Get template content from file system (with caching)
	 */
	private static async getTemplateContent(templateName: string): Promise<string> {
		// Check cache first
		if (this.templateCache.has(templateName)) {
			return this.templateCache.get(templateName)!
		}

		// Load from file system
		const templatePath = join(process.cwd(), 'src', 'templates', 'emails', `${templateName}.html`)
		const content = await readFile(templatePath, 'utf-8')

		// Cache the template
		this.templateCache.set(templateName, content)

		return content
	}

	/**
	 * Replace template variables with actual values
	 */
	private static compileTemplate(template: string, variables: TemplateVariables): string {
		let compiled = template

		// Replace {{variable}} patterns
		for (const [key, value] of Object.entries(variables)) {
			const regex = new RegExp(`{{${key}}}`, 'g')
			compiled = compiled.replace(regex, String(value ?? ''))
		}

		// Handle conditional blocks {{#if variable}}...{{/if}}
		compiled = this.handleConditionals(compiled, variables)

		// Clean up any remaining template syntax
		compiled = compiled.replace(/{{[^}]+}}/g, '')

		return compiled
	}

	/**
	 * Handle conditional template blocks
	 */
	private static handleConditionals(template: string, variables: TemplateVariables): string {
		// Handle {{#if variable}}...{{/if}} blocks
		const conditionalRegex = /{{#if\s+(\w+)}}([\S\s]*?){{\/if}}/g

		return template.replace(conditionalRegex, (match, variableName, content) => {
			const variableValue = variables[variableName]
			return variableValue ? content : ''
		})
	}

	/**
	 * Clear template cache (useful for development)
	 */
	public static clearCache(): void {
		this.templateCache.clear()
	}
}

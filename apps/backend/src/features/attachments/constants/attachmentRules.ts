import { AttachmentReferenceType } from '../enums/AttachmentReferenceType'

export type AttachmentRule = {
	maxSizeMB: number
	extensions: string[]
}

const documentExtensions = [
	'pdf',
	'docx',
	'doc',
	'pages',
	'txt',
	'sheet',
	'xlsx',
	'csv',
	'numbers',
	'pptx',
	'ppt',
	'key',
]

const imageExtensions = ['png', 'jpeg', 'jpg', 'heif']
const requestImageExtensions = ['png', 'jpeg', 'jpg', 'webp']
const requestVideoExtensions = ['mp4', 'mov']

export const defaultAttachmentRule: AttachmentRule = {
	maxSizeMB: 25,
	extensions: [...imageExtensions, ...documentExtensions],
}

/** Upload rules per reference type. Types that are not listed use `defaultAttachmentRule`. */
export const attachmentRules: Partial<Record<AttachmentReferenceType, AttachmentRule>> = {
	// PDF 2.3: PNG/JPG/JPEG/WEBP screenshots and MP4/MOV recordings, up to 100 MB per file
	[AttachmentReferenceType.RequestEvidence]: {
		maxSizeMB: 100,
		extensions: [...requestImageExtensions, ...requestVideoExtensions],
	},
	// PDF 2.4: any example, screenshot, document or process flow
	[AttachmentReferenceType.RequestSupporting]: {
		maxSizeMB: 100,
		extensions: [...requestImageExtensions, ...requestVideoExtensions, ...documentExtensions],
	},
}

export const getAttachmentRule = (referenceType: AttachmentReferenceType): AttachmentRule =>
	attachmentRules[referenceType] ?? defaultAttachmentRule

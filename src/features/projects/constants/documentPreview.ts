// Static data for the document preview modal (per constants.md).

export type PreviewKind = 'pdf' | 'image' | 'text' | 'csv' | 'word' | 'excel' | 'none';

export const PREVIEW_KINDS: Record<string, PreviewKind> = {
    pdf: 'pdf',
    png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image',
    txt: 'text', md: 'text', json: 'text',
    csv: 'csv',
    docx: 'word',
    xlsx: 'excel',
};

/** Types given to the blob URL. Only these are ever handed to the browser to render. */
export const PREVIEW_MIME_TYPES: Record<string, string> = {
    pdf: 'application/pdf',
    png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp',
};

export const PREVIEW_MAX_ROWS = 500;
export const PREVIEW_MAX_TEXT_CHARS = 200_000;
export const PREVIEW_TIMEOUT_MS = 120_000;
export const PREVIEW_SAFE_LINK = /^(https?:|mailto:|#)/i;

export const PREVIEW_COPY = {
    loading: 'Loading preview…',
    failed: 'This file could not be previewed. You can still download it.',
    unsupported: 'No preview for this file type. Download it to view.',
    truncatedRows: `Showing the first ${PREVIEW_MAX_ROWS} rows. Download the file to see the rest.`,
    truncatedText: 'Showing the start of the file. Download it to see the rest.',
} as const;

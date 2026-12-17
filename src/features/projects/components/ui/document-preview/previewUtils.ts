import { PREVIEW_KINDS, PREVIEW_SAFE_LINK, PreviewKind } from '@/features/projects/constants/documentPreview';

export const extensionOf = (fileName?: string | null) =>
    fileName && fileName.includes('.') ? fileName.slice(fileName.lastIndexOf('.') + 1).toLowerCase() : '';

export const previewKindOf = (fileName?: string | null): PreviewKind => PREVIEW_KINDS[extensionOf(fileName)] ?? 'none';

/** Comma-separated text with quoted fields, doubled quotes and either line ending. */
export function parseCsv(text: string): string[][] {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let quoted = false;
    const source = text.replace(/^\uFEFF/, '');
    for (let i = 0; i < source.length; i++) {
        const ch = source[i];
        if (quoted) {
            if (ch === '"' && source[i + 1] === '"') { cell += '"'; i++; }
            else if (ch === '"') quoted = false;
            else cell += ch;
        } else if (ch === '"') quoted = true;
        else if (ch === ',') { row.push(cell); cell = ''; }
        else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else if (ch !== '\r') cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows;
}

/** A document is untrusted input: drop links that could run script (javascript:, data:, ...). */
export function removeUnsafeLinks(root: HTMLElement) {
    root.querySelectorAll('a[href]').forEach(a => {
        const href = a.getAttribute('href') ?? '';
        if (!PREVIEW_SAFE_LINK.test(href.trim())) a.removeAttribute('href');
        else if (!href.startsWith('#')) {
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener noreferrer');
        }
    });
}

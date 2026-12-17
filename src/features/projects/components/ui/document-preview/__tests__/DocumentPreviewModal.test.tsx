import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import JSZip from 'jszip';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { documentsService, Document } from '@/api/services/documents.service';
import { PREVIEW_COPY } from '@/features/projects/constants/documentPreview';
import { DocumentPreviewModal } from '../DocumentPreviewModal';
import { parseCsv, previewKindOf, removeUnsafeLinks } from '../previewUtils';

vi.mock('@/api/services/documents.service', () => ({
    documentsService: { getContent: vi.fn(), getDownloadUrl: vi.fn() },
}));
vi.mock('@/providers/ToastContext', () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock('read-excel-file/browser', () => ({
    default: vi.fn().mockResolvedValue([
        { sheet: 'Costs', data: [['Item', 'Price'], ['Server', 40]] },
        { sheet: 'Notes', data: [['second sheet cell']] },
    ]),
}));

const show = (fileName: string) =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <DocumentPreviewModal doc={{ id: 7, title: 'Plan', file_name: fileName } as Document} onClose={() => {}} />
        </QueryClientProvider>,
    );
const serve = (content: BlobPart) => vi.mocked(documentsService.getContent).mockResolvedValue(new Blob([content]));

/** The smallest real .docx, so the Word path runs the real library. */
async function docx(text: string) {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/document.xml', `<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`);
    return zip.generateAsync({ type: 'arraybuffer' });
}

// Browsers have Blob.text(); the jsdom used for tests does not.
Blob.prototype.text ??= function (this: Blob) {
    return new Promise<string>(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsText(this);
    });
};

beforeEach(() => vi.clearAllMocks());

describe('DocumentPreviewModal', () => {
    it('renders a Word file', async () => {
        serve(await docx('Quarterly plan'));
        show('plan.docx');
        expect(await screen.findByText('Quarterly plan')).toBeInTheDocument();
    });

    it('shows Excel sheets and switches between them', async () => {
        serve('x');
        show('costs.xlsx');
        expect(await screen.findByText('Server')).toBeInTheDocument();
        expect(screen.queryByText('second sheet cell')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('tab', { name: 'Notes' }));
        expect(screen.getByText('second sheet cell')).toBeInTheDocument();
    });

    it('shows CSV as a table', async () => {
        serve('name,qty\n"Desk, oak",2');
        show('stock.csv');
        expect(await screen.findByRole('cell', { name: 'Desk, oak' })).toBeInTheDocument();
    });

    it('shows text files as written', async () => {
        serve('# heading\n<script>alert(1)</script>');
        show('readme.md');
        expect(await screen.findByText(/<script>alert\(1\)<\/script>/)).toBeInTheDocument();
        expect(document.querySelector('script')).toBeNull();
    });

    it.each(['deck.pptx', 'old.doc', 'old.xls', 'bundle.zip'])('offers only download for %s and fetches nothing', fileName => {
        show(fileName);
        expect(screen.getByText(PREVIEW_COPY.unsupported)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /new tab/i })).not.toBeInTheDocument();
        expect(documentsService.getContent).not.toHaveBeenCalled();
    });

    it('says so when the file cannot be fetched', async () => {
        vi.mocked(documentsService.getContent).mockRejectedValue(new Error('404'));
        show('plan.docx');
        await waitFor(() => expect(screen.getByText(PREVIEW_COPY.failed)).toBeInTheDocument());
    });
});

describe('preview helpers', () => {
    it('maps every uploadable extension to a preview kind', () => {
        const kinds = Object.fromEntries(
            ['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'txt', 'csv', 'md', 'json', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip']
                .map(ext => [ext, previewKindOf(`a.${ext.toUpperCase()}`)]));
        expect(kinds).toEqual({
            png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', pdf: 'pdf',
            txt: 'text', csv: 'csv', md: 'text', json: 'text',
            doc: 'none', docx: 'word', xls: 'none', xlsx: 'excel', ppt: 'none', pptx: 'none', zip: 'none',
        });
    });

    it('parses quoted fields and both line endings', () => {
        expect(parseCsv('a,"b ""c""",\r\n"d\ne",f\n')).toEqual([['a', 'b "c"', ''], ['d\ne', 'f']]);
    });

    it('removes script links from document content and keeps web links', () => {
        const root = document.createElement('div');
        root.innerHTML = '<a href="javascript:alert(1)">a</a><a href=" data:text/html,x">b</a><a href="https://example.com">c</a>';
        removeUnsafeLinks(root);
        const [js, data, web] = Array.from(root.querySelectorAll('a'));
        expect(js.hasAttribute('href')).toBe(false);
        expect(data.hasAttribute('href')).toBe(false);
        expect(web.getAttribute('rel')).toBe('noopener noreferrer');
    });
});

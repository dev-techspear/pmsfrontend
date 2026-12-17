import { useQuery } from '@tanstack/react-query';
import { Dialog } from 'primereact/dialog';
import { Download, ExternalLink } from 'lucide-react';
import { documentsService, Document } from '@/api/services/documents.service';
import { Button } from '@/components/forms/Button';
import { useToast } from '@/providers/ToastContext';
import { PREVIEW_COPY } from '@/features/projects/constants/documentPreview';
import { extensionOf, previewKindOf } from './previewUtils';
import { openDocumentFile } from './openDocumentFile';
import { BlobPreview, ExcelPreview, PreviewMessage, TextPreview, WordPreview } from './PreviewRenderers';

/** File types a browser tab shows by itself; anything else would just download from a new tab. */
const TAB_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'txt', 'json'];

export function DocumentPreviewModal({ doc, onClose }: { doc: Document; onClose: () => void }) {
    const { showToast } = useToast();
    const fileName = doc.file_name ?? '';
    const kind = previewKindOf(fileName);

    const { data: blob, isError } = useQuery({
        queryKey: ['document-content', doc.id],
        queryFn: () => documentsService.getContent(doc.id),
        enabled: kind !== 'none',
        gcTime: 0,
        retry: false,
    });

    const open = (mode: 'view' | 'download') =>
        openDocumentFile(doc.id, mode).catch(() => showToast('error', 'Error', 'Could not open this document.'));

    const body = () => {
        if (kind === 'none') return <PreviewMessage>{PREVIEW_COPY.unsupported}</PreviewMessage>;
        if (isError) return <PreviewMessage>{PREVIEW_COPY.failed}</PreviewMessage>;
        if (!blob) return <PreviewMessage>{PREVIEW_COPY.loading}</PreviewMessage>;
        if (kind === 'pdf' || kind === 'image') return <BlobPreview blob={blob} fileName={fileName} kind={kind} />;
        if (kind === 'word') return <WordPreview blob={blob} />;
        if (kind === 'excel') return <ExcelPreview documentId={doc.id} blob={blob} />;
        return <TextPreview documentId={doc.id} blob={blob} asTable={kind === 'csv'} />;
    };

    return (
        <Dialog
            visible
            onHide={onClose}
            dismissableMask
            header={<span className="text-[14px] font-bold truncate block" title={doc.title}>{doc.title}</span>}
            style={{ width: 'min(1000px, 95vw)' }}
        >
            <div className="flex justify-end gap-2 mb-3">
                {TAB_EXTENSIONS.includes(extensionOf(fileName)) && (
                    <Button variant="secondary" size="sm" icon={<ExternalLink size={13} />} onClick={() => open('view')}>
                        Open in new tab
                    </Button>
                )}
                <Button variant="secondary" size="sm" icon={<Download size={13} />} onClick={() => open('download')}>
                    Download
                </Button>
            </div>
            {body()}
        </Dialog>
    );
}

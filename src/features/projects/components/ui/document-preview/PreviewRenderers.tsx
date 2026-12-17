import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { renderAsync } from 'docx-preview';
import readXlsxFile from 'read-excel-file/browser';
import { PREVIEW_COPY, PREVIEW_MAX_ROWS, PREVIEW_MAX_TEXT_CHARS, PREVIEW_MIME_TYPES } from '@/features/projects/constants/documentPreview';
import { extensionOf, parseCsv, removeUnsafeLinks } from './previewUtils';

export const PreviewMessage = ({ children }: { children: React.ReactNode }) => (
    <p role="status" className="p-10 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>{children}</p>
);

/** PDF and images: the browser renders them from a local blob URL typed by extension. */
export function BlobPreview({ blob, fileName, kind }: { blob: Blob; fileName: string; kind: 'pdf' | 'image' }) {
    const [url, setUrl] = useState<string>();
    useEffect(() => {
        const next = URL.createObjectURL(new Blob([blob], { type: PREVIEW_MIME_TYPES[extensionOf(fileName)] }));
        setUrl(next);
        return () => URL.revokeObjectURL(next);
    }, [blob, fileName]);

    if (!url) return <PreviewMessage>{PREVIEW_COPY.loading}</PreviewMessage>;
    return kind === 'pdf'
        ? <iframe title={fileName} src={url} className="w-full h-[70vh] border-0" />
        : <img src={url} alt={fileName} className="max-w-full max-h-[70vh] mx-auto object-contain" />;
}

function Table({ rows }: { rows: unknown[][] }) {
    return (
        <>
            <div className="overflow-auto max-h-[64vh]">
                <table className="text-[12px] border-collapse" style={{ color: 'var(--text-primary)' }}>
                    <tbody>
                        {rows.slice(0, PREVIEW_MAX_ROWS).map((row, r) => (
                            <tr key={r}>
                                {row.map((cell, c) => (
                                    <td key={c} className="px-2 py-1 whitespace-pre" style={{ border: '1px solid var(--border-color)' }}>
                                        {cell instanceof Date ? cell.toLocaleDateString(undefined, { timeZone: 'UTC' }) : String(cell ?? '')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {rows.length > PREVIEW_MAX_ROWS && <PreviewMessage>{PREVIEW_COPY.truncatedRows}</PreviewMessage>}
        </>
    );
}

/** Reads the blob as text (TXT, Markdown, JSON as written; CSV as a table). */
export function TextPreview({ documentId, blob, asTable }: { documentId: number; blob: Blob; asTable: boolean }) {
    const { data, isError } = useQuery({
        queryKey: ['document-text', documentId],
        queryFn: () => blob.text(),
        gcTime: 0,
        retry: false,
    });
    if (isError) return <PreviewMessage>{PREVIEW_COPY.failed}</PreviewMessage>;
    if (data === undefined) return <PreviewMessage>{PREVIEW_COPY.loading}</PreviewMessage>;
    if (asTable) return <Table rows={parseCsv(data)} />;
    return (
        <>
            <pre className="overflow-auto max-h-[64vh] p-3 text-[12px] whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>
                {data.slice(0, PREVIEW_MAX_TEXT_CHARS)}
            </pre>
            {data.length > PREVIEW_MAX_TEXT_CHARS && <PreviewMessage>{PREVIEW_COPY.truncatedText}</PreviewMessage>}
        </>
    );
}

export function WordPreview({ blob }: { blob: Blob }) {
    const host = useRef<HTMLDivElement>(null);
    const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

    useEffect(() => {
        let cancelled = false;
        const target = document.createElement('div');
        setState('loading');
        // renderAltChunks would run HTML embedded in the file, so it stays off.
        renderAsync(blob, target, undefined, { renderAltChunks: false, inWrapper: true })
            .then(() => {
                if (cancelled || !host.current) return;
                removeUnsafeLinks(target);
                host.current.replaceChildren(target);
                setState('ready');
            })
            .catch(() => { if (!cancelled) setState('failed'); });
        return () => { cancelled = true; };
    }, [blob]);

    return (
        <>
            {state === 'loading' && <PreviewMessage>{PREVIEW_COPY.loading}</PreviewMessage>}
            {state === 'failed' && <PreviewMessage>{PREVIEW_COPY.failed}</PreviewMessage>}
            <div ref={host} className="overflow-auto max-h-[70vh]" style={{ color: '#000' }} />
        </>
    );
}

export function ExcelPreview({ documentId, blob }: { documentId: number; blob: Blob }) {
    const [active, setActive] = useState(0);
    const { data: sheets, isError } = useQuery({
        queryKey: ['document-sheets', documentId],
        queryFn: () => readXlsxFile(blob),
        gcTime: 0,
        retry: false,
    });
    if (isError) return <PreviewMessage>{PREVIEW_COPY.failed}</PreviewMessage>;
    if (!sheets) return <PreviewMessage>{PREVIEW_COPY.loading}</PreviewMessage>;
    return (
        <>
            {sheets.length > 1 && (
                <div className="flex gap-1 flex-wrap mb-2" role="tablist">
                    {sheets.map((s, i) => (
                        <button
                            key={s.sheet}
                            type="button"
                            role="tab"
                            aria-selected={i === active}
                            onClick={() => setActive(i)}
                            className={`px-3 py-1 rounded-lg text-[12px] ${i === active ? 'font-bold' : ''}`}
                            style={{ border: '1px solid var(--border-color)', color: 'var(--text-primary)', background: i === active ? 'var(--bg-secondary)' : 'transparent' }}
                        >
                            {s.sheet}
                        </button>
                    ))}
                </div>
            )}
            <Table rows={(sheets[active]?.data ?? []) as unknown[][]} />
        </>
    );
}

import { documentsService } from '@/api/services/documents.service';

/**
 * Files are never reachable by a permanent URL. The server checks sharing first and returns a
 * short-lived storage link; the auth token is never put in a URL.
 */
export async function openDocumentFile(id: number, mode: 'view' | 'download') {
    // Open the tab inside the click so popup blockers allow it, then point it at the link.
    const tab = mode === 'view' ? window.open('', '_blank') : null;
    try {
        const { url } = await documentsService.getDownloadUrl(id, mode === 'view');
        if (tab) {
            tab.opener = null;
            tab.location.href = url;
        } else {
            const a = document.createElement('a');
            a.href = url;
            a.rel = 'noreferrer';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    } catch (error) {
        tab?.close();
        throw error;
    }
}

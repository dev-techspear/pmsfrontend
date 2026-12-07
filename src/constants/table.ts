/**
 * List/table constants (FD016). Must match the API list contract (BD045):
 * default page size 20, maximum 100, sort written as `field:asc` / `field:desc`.
 */

export const TABLE_PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export const TABLE_DEFAULT_PAGE_SIZE = 20;
export const TABLE_MAX_PAGE_SIZE = 100;

export const SORT_ASC = 'asc';
export const SORT_DESC = 'desc';
export const SORT_SEPARATOR = ':';

/** Query-string keys the table keeps in the URL. */
export const TABLE_URL_KEYS = {
    PAGE: 'page',
    PAGE_SIZE: 'page_size',
    SORT: 'sort',
} as const;

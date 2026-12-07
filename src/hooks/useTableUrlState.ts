import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { LazyParams } from '@/components/data-display/DataTable';
import {
    SORT_ASC,
    SORT_DESC,
    SORT_SEPARATOR,
    TABLE_DEFAULT_PAGE_SIZE,
    TABLE_PAGE_SIZE_OPTIONS,
    TABLE_URL_KEYS,
} from '@/constants/table';

/** Query parameters for the API list contract, plus the legacy skip/limit pair. */
export interface TableApiParams {
    page: number;
    page_size: number;
    sort?: string;
    skip: number;
    limit: number;
}

/** `sortField` + PrimeReact `sortOrder` (1 asc, -1 desc) -> `field:asc`. Undefined when not sorted. */
export function toApiSort(sortField?: string, sortOrder?: number | null): string | undefined {
    if (!sortField || !sortOrder) return undefined;
    return `${sortField}${SORT_SEPARATOR}${sortOrder < 0 ? SORT_DESC : SORT_ASC}`;
}

/** `field:desc` -> { sortField, sortOrder }. Anything malformed is treated as "not sorted". */
export function fromApiSort(sort: string | null): Pick<LazyParams, 'sortField' | 'sortOrder'> {
    if (!sort) return {};
    const [field, dir = SORT_ASC] = sort.split(SORT_SEPARATOR);
    if (!field || (dir !== SORT_ASC && dir !== SORT_DESC)) return {};
    return { sortField: field, sortOrder: dir === SORT_DESC ? -1 : 1 };
}

function readPageSize(raw: string | null, fallback: number): number {
    const n = Number(raw);
    return (TABLE_PAGE_SIZE_OPTIONS as readonly number[]).includes(n) ? n : fallback;
}

function readPage(raw: string | null): number {
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 ? n : 1;
}

/**
 * Table paging and sort kept in the URL (`?page=2&page_size=50&sort=due_date:desc`),
 * so links, refresh and Back keep the view. Default values are left out of the URL.
 */
export function useTableUrlState(defaultPageSize: number = TABLE_DEFAULT_PAGE_SIZE) {
    const [searchParams, setSearchParams] = useSearchParams();

    const lazyParams: LazyParams = useMemo(() => {
        const rows = readPageSize(searchParams.get(TABLE_URL_KEYS.PAGE_SIZE), defaultPageSize);
        const page = readPage(searchParams.get(TABLE_URL_KEYS.PAGE));
        return { first: (page - 1) * rows, rows, page: page - 1, ...fromApiSort(searchParams.get(TABLE_URL_KEYS.SORT)) };
    }, [searchParams, defaultPageSize]);

    const setLazyParams = useCallback(
        (next: LazyParams) => {
            setSearchParams(
                (prev) => {
                    const params = new URLSearchParams(prev);
                    const sort = toApiSort(next.sortField, next.sortOrder);
                    const sortChanged = sort !== (prev.get(TABLE_URL_KEYS.SORT) ?? undefined);
                    const sizeChanged = next.rows !== lazyParams.rows;
                    // A new sort or page size starts again from page 1.
                    const page = sortChanged || sizeChanged ? 1 : Math.floor(next.first / next.rows) + 1;

                    if (page > 1) params.set(TABLE_URL_KEYS.PAGE, String(page));
                    else params.delete(TABLE_URL_KEYS.PAGE);
                    if (next.rows !== defaultPageSize) params.set(TABLE_URL_KEYS.PAGE_SIZE, String(next.rows));
                    else params.delete(TABLE_URL_KEYS.PAGE_SIZE);
                    if (sort) params.set(TABLE_URL_KEYS.SORT, sort);
                    else params.delete(TABLE_URL_KEYS.SORT);
                    return params;
                },
                { replace: false },
            );
        },
        [setSearchParams, lazyParams.rows, defaultPageSize],
    );

    const apiParams: TableApiParams = useMemo(
        () => ({
            page: lazyParams.page + 1,
            page_size: lazyParams.rows,
            sort: toApiSort(lazyParams.sortField, lazyParams.sortOrder),
            skip: lazyParams.first,
            limit: lazyParams.rows,
        }),
        [lazyParams],
    );

    return { lazyParams, setLazyParams, apiParams };
}

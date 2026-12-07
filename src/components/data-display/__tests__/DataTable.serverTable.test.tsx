import React from 'react';
import { describe, expect, it } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { DataTable, DataTableColumn } from '../DataTable';
import { useTableUrlState, TableApiParams } from '@/hooks/useTableUrlState';
import { TABLE_DEFAULT_PAGE_SIZE, TABLE_PAGE_SIZE_OPTIONS } from '@/constants/table';

/**
 * FD016: the shared table sorts in the API (never in the browser), pages on the server,
 * offers the records-per-page options from constants, and keeps all of it in the URL.
 */

type Row = { id: number; name: string; owner: string };

// The "API" hands back rows in a fixed order that is NOT alphabetical. Whatever it returns is
// what must be shown: if the table re-sorted the page in the browser this order would change.
const SERVER_ROWS: Row[] = [
    { id: 1, name: 'Charlie', owner: 'Zed' },
    { id: 2, name: 'Alpha', owner: 'Amy' },
    { id: 3, name: 'Bravo', owner: 'Max' },
];
const TOTAL = 137;

const columns: DataTableColumn<Row>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'owner', header: 'Owner', sortable: true, sortKey: 'owner_name' },
    { key: 'id', header: 'Id' },
];

const calls: TableApiParams[] = [];
let lastSearch = '';

function Harness() {
    const { lazyParams, setLazyParams, apiParams } = useTableUrlState();
    const location = useLocation();
    lastSearch = location.search;
    React.useEffect(() => { calls.push(apiParams); }, [apiParams]);
    return (
        <DataTable<Row>
            columns={columns}
            data={SERVER_ROWS}
            dataKey="id"
            lazy
            totalRecords={TOTAL}
            lazyParams={lazyParams}
            onLazyLoad={setLazyParams}
        />
    );
}

function renderAt(url = '/list') {
    calls.length = 0;
    return render(
        <MemoryRouter initialEntries={[url]}>
            <Harness />
        </MemoryRouter>,
    );
}

const lastCall = () => calls[calls.length - 1];
const header = (name: string) => screen.getByRole('columnheader', { name: new RegExp(name) });
const shownNames = () =>
    screen.getAllByRole('row').slice(1).map((r) => within(r).getAllByRole('cell')[0].textContent);

describe('DataTable as the shared server table (FD016)', () => {
    it('starts on page 1 with the default page size and no sort', () => {
        renderAt();
        expect(lastCall()).toEqual({ page: 1, page_size: TABLE_DEFAULT_PAGE_SIZE, sort: undefined, skip: 0, limit: TABLE_DEFAULT_PAGE_SIZE });
    });

    it('clicking a header asks the API to sort: asc, then desc, then cleared', () => {
        renderAt();
        fireEvent.click(header('Name'));
        expect(lastCall().sort).toBe('name:asc');
        expect(lastSearch).toContain('sort=name%3Aasc');
        fireEvent.click(header('Name'));
        expect(lastCall().sort).toBe('name:desc');
        fireEvent.click(header('Name'));
        expect(lastCall().sort).toBeUndefined();
        expect(lastSearch).not.toContain('sort=');
    });

    it('sends the column sortKey, not the display key', () => {
        renderAt();
        fireEvent.click(header('Owner'));
        expect(lastCall().sort).toBe('owner_name:asc');
    });

    it('never re-sorts rows in the browser: rows show in the order the API returned them', () => {
        renderAt('/list?sort=name:asc');
        expect(header('Name').getAttribute('aria-sort')).toBe('ascending'); // the indicator follows the URL
        expect(shownNames()).toEqual(SERVER_ROWS.map((r) => r.name));
    });

    it('a new sort goes back to page 1', () => {
        renderAt('/list?page=4');
        expect(lastCall().page).toBe(4);
        fireEvent.click(header('Name'));
        expect(lastCall()).toMatchObject({ page: 1, skip: 0, sort: 'name:asc' });
    });

    it('offers exactly the records-per-page options from constants, and a choice resets to page 1', async () => {
        renderAt('/list?page=3');
        const dropdown = document.querySelector('.p-paginator .p-dropdown') as HTMLElement;
        expect(dropdown).toBeTruthy();
        await act(async () => { fireEvent.click(dropdown); });
        const overlay = () => Array.from(document.querySelectorAll<HTMLElement>('.p-dropdown-panel li[role="option"]'));
        await waitFor(() => expect(overlay().length).toBeGreaterThan(0));
        const options = overlay().map((o) => Number(o.textContent));
        expect(options).toEqual([...TABLE_PAGE_SIZE_OPTIONS]);
        await act(async () => { fireEvent.click(overlay().find((o) => o.textContent === '50')!); });
        expect(lastCall()).toMatchObject({ page: 1, page_size: 50, limit: 50, skip: 0 });
        expect(lastSearch).toContain('page_size=50');
    });

    it('reads page, page size and sort back from the URL', () => {
        renderAt('/list?page=2&page_size=50&sort=owner_name:desc');
        expect(lastCall()).toEqual({ page: 2, page_size: 50, sort: 'owner_name:desc', skip: 50, limit: 50 });
    });

    it('ignores a page size that is not one of the options, and a malformed sort', () => {
        renderAt('/list?page_size=7&sort=name:sideways&page=-2');
        expect(lastCall()).toEqual({ page: 1, page_size: TABLE_DEFAULT_PAGE_SIZE, sort: undefined, skip: 0, limit: TABLE_DEFAULT_PAGE_SIZE });
    });

    it("shows 'x–y of total' from the API total", () => {
        renderAt('/list?page=2&page_size=50');
        const footer = screen.getByText(/Showing/).closest('p')!;
        expect(footer.textContent?.replace(/\s+/g, ' ')).toBe(`Showing 51–100 of ${TOTAL}`);
    });

    it('moving to the next page asks the API for it', async () => {
        renderAt();
        await act(async () => { fireEvent.click(document.querySelector('.p-paginator-next') as HTMLElement); });
        expect(lastCall()).toMatchObject({ page: 2, skip: TABLE_DEFAULT_PAGE_SIZE });
        expect(lastSearch).toContain('page=2');
    });
});

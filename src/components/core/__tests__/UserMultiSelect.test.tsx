import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const get = vi.fn();
vi.mock('@/api/client', () => ({ api: { get: (...a: any[]) => get(...a) } }));

import { UserMultiSelect } from '../UserMultiSelect';

const LOCAL = [{ id: 6, first_name: 'Dipak', last_name: 'IT', email: 'dipak@techspearin.onmicrosoft.com' }];
// The API serialises snake_case, exactly as the real /graph/search-users does.
const DIRECTORY = [
  { id: 'guid-1', display_name: 'Deepak', mail: 'deepak@gmail.com', user_principal_name: 'deepak_gmail#EXT#' },
  { id: 'guid-2', display_name: null, mail: null, user_principal_name: null },
];

function mockApi() {
  get.mockImplementation((url: string) =>
    Promise.resolve({ data: url === '/users/search' ? LOCAL : DIRECTORY }));
}

async function typeQuery(text: string) {
  const input = screen.getByRole('combobox', { hidden: true }) as HTMLInputElement
    ?? document.querySelector('input');
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: text } });
}

describe('UserMultiSelect', () => {
  beforeEach(() => { get.mockReset(); mockApi(); });

  it('shows directory people by name, and never shows a nameless row', async () => {
    render(<UserMultiSelect value={[]} onChange={() => {}} />);
    await typeQuery('dip');
    expect(await screen.findByText('Dipak IT', {}, { timeout: 3000 })).toBeTruthy();
    expect(await screen.findByText('Deepak', {}, { timeout: 3000 })).toBeTruthy();
    expect(screen.queryByText('No email')).toBeNull();
  });

  it('local-only mode never asks the Microsoft directory', async () => {
    render(<UserMultiSelect value={[]} onChange={() => {}} useLocalSearch />);
    await typeQuery('dip');
    expect(await screen.findByText('Dipak IT', {}, { timeout: 3000 })).toBeTruthy();
    await waitFor(() => expect(get).toHaveBeenCalled());
    expect(get.mock.calls.some(c => c[0] === '/graph/search-users')).toBe(false);
    expect(screen.queryByText('Deepak')).toBeNull();
  });
});

import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TimelineChart, type TimelineItem } from '../TimelineChart';

const items: TimelineItem[] = [
  { id: 1, label: 'Kanakku', start: '2026-12-07', end: '2027-03-01', progress: 40 },
  { id: 2, label: 'Spear ID', start: '2027-04-27', end: '2027-08-05', progress: 0 },
  { id: 3, label: 'Storage Hub', start: null, end: null },
];

describe('TimelineChart', () => {
  it('draws one row for every dated item and lists undated ones separately', () => {
    render(<TimelineChart items={items} />);
    expect(screen.getByText('Kanakku')).toBeTruthy();
    expect(screen.getByText('Spear ID')).toBeTruthy();
    expect(screen.getByText(/No dates yet: Storage Hub/)).toBeTruthy();
  });

  it('shows the empty message when nothing has dates', () => {
    render(<TimelineChart items={[{ id: 9, label: 'X' }]} emptyText="Nothing planned" />);
    expect(screen.getByText('Nothing planned')).toBeTruthy();
  });

  it('calls onClick when a row is clicked', () => {
    const onClick = vi.fn();
    render(<TimelineChart items={[{ id: 1, label: 'Kanakku', start: '2026-12-07', end: '2027-01-01', onClick }]} />);
    fireEvent.click(screen.getByText('Kanakku'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

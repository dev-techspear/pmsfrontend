import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssistantMessage } from '../components/AssistantMessage';
import type { AssistantMessageItem } from '../types/assistant.types';

describe('AssistantMessage', () => {
  it('renders HTML markup as plain text, not as HTML', () => {
    const message: AssistantMessageItem = {
      id: 'a1',
      role: 'assistant',
      content: '<script>alert("x")</script><b>bold</b>',
      response_type: 'chat',
      data: null,
      created_at: new Date().toISOString(),
    };

    render(
      <AssistantMessage
        message={message}
        isLoading={false}
        onConfirmAction={vi.fn()}
        onCancelAction={vi.fn()}
      />
    );

    expect(screen.getByText(/<script>alert\("x"\)<\/script><b>bold<\/b>/)).toBeInTheDocument();
    expect(document.querySelector('script')).toBeNull();
    expect(document.querySelector('b')).toBeNull();
  });
});

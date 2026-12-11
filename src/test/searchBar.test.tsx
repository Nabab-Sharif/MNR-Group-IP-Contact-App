import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SearchBar, { type SearchSuggestion } from '@/components/SearchBar';

const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;
let scrollIntoView: ReturnType<typeof vi.fn>;

beforeEach(() => {
  scrollIntoView = vi.fn();
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
  });
});

afterEach(() => {
  cleanup();
  if (originalScrollIntoView) {
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: originalScrollIntoView,
    });
  } else {
    delete (HTMLElement.prototype as any).scrollIntoView;
  }
});

describe('SearchBar suggestions', () => {
  it('does not scroll the page when a suggestion is only hovered', () => {
    const suggestions: SearchSuggestion[] = [
      { id: 'alice', label: 'Alice Rahman', type: 'person', value: 'Alice Rahman' },
    ];

    render(<SearchBar value="Alice" onChange={vi.fn()} suggestions={suggestions} />);
    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.mouseEnter(screen.getByRole('button', { name: /Alice Rahman/ }));

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
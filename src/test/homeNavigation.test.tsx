import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Index from '@/pages/Index';

vi.mock('@/hooks/useAllData', () => ({
  useAllData: () => ({ offices: [], departments: [], entries: [], loading: false }),
}));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ permissions: { copyEmail: false, sendEmail: false, printExt: false, printPhone: false, copyPhone: false, viewLocation: false } }),
}));
vi.mock('@/components/Header', () => ({ default: () => null }));
vi.mock('@/components/Footer', () => ({ default: () => null }));
vi.mock('@/components/OfficeCard', () => ({ default: () => null }));

const HomeWithBackButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <>
      <Index />
      <button type="button" onClick={() => navigate(-1)}>Go back</button>
      <output data-testid="location-search">{location.search}</output>
    </>
  );
};

afterEach(cleanup);

describe('home filter URL synchronization', () => {
  it('keeps browser Back on the restored filter instead of navigating forward again', async () => {
    render(
      <MemoryRouter initialEntries={['/?q=previous', '/?q=current']} initialIndex={1}>
        <Routes><Route path="/" element={<HomeWithBackButton />} /></Routes>
      </MemoryRouter>,
    );
    const search = screen.getByRole('textbox');
    await waitFor(() => expect(search).toHaveValue('current'));

    fireEvent.click(screen.getByRole('button', { name: 'Go back' }));
    await waitFor(() => expect(search).toHaveValue('previous'));
    await new Promise(resolve => setTimeout(resolve, 40));

    expect(screen.getByTestId('location-search')).toHaveTextContent('?q=previous');
    expect(search).toHaveValue('previous');
  });
});
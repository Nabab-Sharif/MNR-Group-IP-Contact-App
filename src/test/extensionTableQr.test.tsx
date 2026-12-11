import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ExtensionTable from '@/components/ExtensionTable';
import type { PhoneEntry } from '@/types/phone';

afterEach(cleanup);

describe('mobile contact QR controls', () => {
  it('opens the email QR when tapped in the mobile card', () => {
    const entry = {
      id: 'entry-1',
      department_id: 'department-1',
      extension: '101',
      name: 'Demo Person',
      phone: '',
      email: 'demo@gmail.com',
      status: 'active',
    } as PhoneEntry;

    render(<ExtensionTable entries={[entry]} title="Contacts" hideHeader />);

    const emailQrButtons = screen.getAllByRole('button', { name: /Email.*Show QR code/i });
    fireEvent.click(emailQrButtons[emailQrButtons.length - 1]);

    expect(screen.getAllByText('Scan this code')).toHaveLength(1);
  });
});
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TicketRow, type TicketRowProps } from './TicketRow';
import { TicketRowHeader } from './TicketRowHeader';

const engineer = { name: 'Sam K.', initial: 'SK', tint: '#22c55e' };
const reporter = { name: 'Jordan D.', initial: 'JD', isYou: true };

function row(props: Partial<TicketRowProps> = {}) {
  return (
    <ul>
      <TicketRow
        ticketId="ENG-1055"
        title="Upgrade Redis client"
        status="blocked"
        statusLabel="Blocked"
        priority="high"
        engineer={engineer}
        reporter={reporter}
        onOpen={() => {}}
        {...props}
      />
    </ul>
  );
}

describe('TicketRow', () => {
  it('opens the ticket from its title, once', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(row({ onOpen }));
    await user.click(
      screen.getByRole('button', { name: 'Upgrade Redis client' }),
    );
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('opens the ticket when the row is clicked outside the title', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(row({ onOpen }));
    await user.click(screen.getByRole('img', { name: 'Blocked' }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('opens the ticket from the keyboard', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(row({ onOpen }));
    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Upgrade Redis client' }),
    ).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('opens the ticket from a row click inside an interactive ancestor', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(<div role="button">{row({ onOpen })}</div>);
    await user.click(screen.getByText('ENG-1055'));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('does not open the ticket when text in the row is selected', () => {
    const onOpen = vi.fn();
    render(row({ onOpen }));
    const id = screen.getByText('ENG-1055');
    const selection = window.getSelection();
    if (selection === null) throw new Error('expected a selection');
    const range = document.createRange();
    range.selectNodeContents(id);
    selection.removeAllRanges();
    selection.addRange(range);
    fireEvent.click(id);
    selection.removeAllRanges();
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('draws the reporter without a tint', () => {
    render(
      row({
        reporter: {
          name: 'Priya K.',
          initial: 'PK',
          // @ts-expect-error reporters are drawn without a tint
          tint: '#cfe0d4',
        },
      }),
    );
    const avatar = screen
      .getAllByRole('img', { hidden: true })
      .find((img) => img.getAttribute('aria-label') === 'Priya K.');
    if (avatar === undefined) throw new Error('expected the reporter avatar');
    expect(avatar.style.getPropertyValue('--ds-color-avatar-tint')).toBe('');
  });

  it('marks the open ticket as current', () => {
    const { rerender } = render(row({ active: true }));
    const title = screen.getByRole('button', { name: 'Upgrade Redis client' });
    expect(title).toHaveAttribute('aria-current', 'true');
    rerender(row());
    expect(title).not.toHaveAttribute('aria-current');
  });

  it('gives done tickets the done styling', () => {
    const { rerender } = render(row({ status: 'done', statusLabel: 'Done' }));
    expect(screen.getByRole('listitem')).toHaveClass('done');
    rerender(row());
    expect(screen.getByRole('listitem')).not.toHaveClass('done');
  });

  it('labels the engineer, reporter and priority for screen readers', () => {
    render(row());
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('Priority:');
    expect(item).toHaveTextContent('Engineer: Sam K.');
    expect(item).toHaveTextContent('Reporter: Jordan D.');
  });

  it('shows Unassigned when nobody is assigned', () => {
    render(row({ engineer: null }));
    expect(screen.getByRole('listitem')).toHaveTextContent(
      'Engineer: Unassigned',
    );
  });

  it('counts pull requests in the meta line', () => {
    const { rerender } = render(row({ prCount: 1 }));
    expect(screen.getByText('1 PR')).toBeInTheDocument();
    rerender(row({ prCount: 2 }));
    expect(screen.getByText('2 PRs')).toBeInTheDocument();
    rerender(row());
    expect(screen.queryByText(/PR/)).toBeNull();
  });

  it('shows the QA meter for tickets in QA', () => {
    const { rerender } = render(
      row({ qa: { passed: 3, total: 5, failed: 1 } }),
    );
    expect(screen.getByText('QA 3/5')).toBeInTheDocument();
    expect(screen.getByText('· 1 failed')).toBeInTheDocument();
    rerender(row({ qa: { passed: 5, total: 5, failed: 0 } }));
    expect(screen.queryByText(/failed/)).toBeNull();
  });
});

describe('TicketRowHeader', () => {
  it('captions the columns for sighted users only', () => {
    render(<TicketRowHeader />);
    for (const caption of ['Ticket', 'Priority', 'Engineer', 'Reporter']) {
      expect(
        screen.getByText(caption).closest('[aria-hidden="true"]'),
      ).not.toBeNull();
    }
  });
});

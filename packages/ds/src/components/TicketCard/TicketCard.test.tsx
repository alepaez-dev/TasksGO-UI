import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TicketCard, type TicketCardProps } from './TicketCard';

const sam = { name: 'Sam K.', initial: 'SK', tint: '#7d9b84' };

function card(props: Partial<TicketCardProps> = {}) {
  return (
    <ul>
      <TicketCard
        ticketId="ENG-1042"
        title="Implement dynamic edge-cache invalidation"
        status="in-progress"
        priority="high"
        engineer={sam}
        onOpen={() => {}}
        {...props}
      />
    </ul>
  );
}

function title() {
  return screen.getByRole('button', {
    name: 'Implement dynamic edge-cache invalidation',
  });
}

describe('TicketCard', () => {
  it('opens the ticket from its title, once', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(card({ onOpen }));
    await user.click(title());
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('opens the ticket when the card is clicked outside the title', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(card({ onOpen }));
    await user.click(screen.getByText('ENG-1042'));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('opens the ticket from the keyboard', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(card({ onOpen }));
    await user.tab();
    expect(title()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('does not open the ticket when text in the card is selected', () => {
    const onOpen = vi.fn();
    render(card({ onOpen }));
    const id = screen.getByText('ENG-1042');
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

  it('marks the open ticket as current', () => {
    const { rerender } = render(card({ active: true }));
    expect(title()).toHaveAttribute('aria-current', 'true');
    rerender(card());
    expect(title()).not.toHaveAttribute('aria-current');
  });

  it('mutes the title of done tickets', () => {
    const { rerender } = render(card({ status: 'done' }));
    expect(screen.getByRole('listitem')).toHaveClass('done');
    rerender(card());
    expect(screen.getByRole('listitem')).not.toHaveClass('done');
  });

  it('labels the priority and the engineer for screen readers', () => {
    const { rerender } = render(card());
    expect(screen.getByRole('listitem')).toHaveTextContent('Priority:');
    expect(screen.getByRole('listitem')).toHaveTextContent('Engineer: Sam K.');
    rerender(card({ engineer: null }));
    expect(screen.getByRole('listitem')).toHaveTextContent(
      'Engineer: Unassigned',
    );
  });

  it('reads the pull request count', () => {
    const { rerender } = render(card({ prCount: 2 }));
    expect(screen.getByRole('listitem')).toHaveTextContent('Pull requests: 2');
    rerender(card());
    expect(screen.getByRole('listitem')).not.toHaveTextContent('Pull requests');
  });

  it('shows QA failures in words, not only in colour', () => {
    const { rerender } = render(
      card({ status: 'in-qa', qa: { passed: 3, total: 5, failed: 1 } }),
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('QA 3/5 · 1 failed');
    rerender(card({ status: 'in-qa', qa: { passed: 3, total: 5, failed: 0 } }));
    expect(screen.getByRole('listitem')).toHaveTextContent('QA 3/5');
    expect(screen.getByRole('listitem')).not.toHaveTextContent('failed');
  });
});

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';
import { TicketCard } from '../TicketCard';
import { BoardCell } from './BoardCell';

const sam = { name: 'Sam K.', initial: 'SK' };

function cards() {
  return [
    <TicketCard
      key="ENG-1"
      ticketId="ENG-1"
      title="First"
      status="todo"
      priority="high"
      engineer={sam}
      onOpen={() => {}}
    />,
    <TicketCard
      key="ENG-2"
      ticketId="ENG-2"
      title="Second"
      status="todo"
      priority="low"
      engineer={null}
      onOpen={() => {}}
    />,
  ];
}

const footer = <Button variant="quiet">Show 2 more</Button>;

describe('BoardCell', () => {
  it('lists its cards under its label', () => {
    render(
      <BoardCell label="Todo" count={2}>
        {cards()}
      </BoardCell>,
    );
    const list = screen.getByRole('list', { name: 'Todo' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
  });

  it('renders no list when it has no tickets', () => {
    render(<BoardCell label="Todo" count={0} />);
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('renders its footer', () => {
    render(
      <BoardCell label="Done" count={2} footer={footer}>
        {cards()}
      </BoardCell>,
    );
    expect(
      screen.getByRole('button', { name: 'Show 2 more' }),
    ).toBeInTheDocument();
  });

  it('shows only its count when collapsed', () => {
    const { container } = render(
      <BoardCell
        label="Backlog"
        count={5}
        collapsed
        collapsedCaption="Backlog"
        footer={footer}
      >
        {cards()}
      </BoardCell>,
    );
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Show 2 more' })).toBeNull();
    expect(container).toHaveTextContent('Backlog: 5');
  });

  it('expands when the collapsed strip is clicked', async () => {
    const user = userEvent.setup();
    const onExpand = vi.fn();
    render(
      <BoardCell label="Backlog" count={5} collapsed onExpand={onExpand} />,
    );
    await user.click(screen.getByText('5'));
    expect(onExpand).toHaveBeenCalledTimes(1);
  });

  it('takes onExpand as its only click handler', async () => {
    const user = userEvent.setup();
    const onExpand = vi.fn();
    render(
      <BoardCell
        label="Backlog"
        count={5}
        collapsed
        onExpand={onExpand}
        // @ts-expect-error onExpand is the cell's click handler
        onClick={() => {}}
      />,
    );
    await user.click(screen.getByText('5'));
    expect(onExpand).toHaveBeenCalledTimes(1);
  });

  it('looks clickable only when it can expand', () => {
    const { rerender } = render(
      <BoardCell label="Backlog" count={5} collapsed onExpand={() => {}} />,
    );
    expect(screen.getByText('5').parentElement).toHaveClass('expandable');
    rerender(<BoardCell label="Backlog" count={5} collapsed />);
    expect(screen.getByText('5').parentElement).not.toHaveClass('expandable');
  });

  it('names its list only through its label', () => {
    const { container, rerender } = render(
      <BoardCell
        label="Todo"
        count={2}
        aria-label="Other"
        aria-labelledby="other"
      >
        {cards()}
      </BoardCell>,
    );
    expect(screen.getByRole('list', { name: 'Todo' })).toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute('aria-label');
    expect(container.firstElementChild).not.toHaveAttribute('aria-labelledby');
    rerender(
      <BoardCell
        label="Backlog"
        count={5}
        collapsed
        aria-label="Other"
        aria-labelledby="other"
      />,
    );
    expect(container.firstElementChild).not.toHaveAttribute('aria-label');
    expect(container.firstElementChild).not.toHaveAttribute('aria-labelledby');
  });
});

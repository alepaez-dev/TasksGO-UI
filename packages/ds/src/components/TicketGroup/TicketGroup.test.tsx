import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from '../Button';
import { StatusIcon } from '../StatusIcon';
import { TicketRow } from '../TicketRow';
import { TicketGroup, type TicketGroupProps } from './TicketGroup';

const person = { name: 'Sam K.', initial: 'SK' };

function ticket(ticketId: string, title: string) {
  return (
    <TicketRow
      key={ticketId}
      ticketId={ticketId}
      title={title}
      status="blocked"
      statusLabel="Blocked"
      priority="high"
      engineer={person}
      reporter={person}
      onOpen={() => {}}
    />
  );
}

function group(overrides: Partial<TicketGroupProps> = {}) {
  return (
    <TicketGroup title="Blocked" count={4} {...overrides}>
      {ticket('ENG-1', 'First')}
      {ticket('ENG-2', 'Second')}
    </TicketGroup>
  );
}

describe('TicketGroup', () => {
  it('is a region named by its title', () => {
    render(group());
    expect(screen.getByRole('region', { name: 'Blocked' })).toBeInTheDocument();
  });

  it('keeps its title as the region name when given another aria-labelledby', () => {
    render(
      <>
        <h3 id="other">Other</h3>
        {group({ 'aria-labelledby': 'other' })}
      </>,
    );
    expect(screen.getByRole('region', { name: 'Blocked' })).toBeInTheDocument();
  });

  it('titles the group with an h2 by default and the given level otherwise', () => {
    const { rerender } = render(group());
    expect(
      screen.getByRole('heading', { level: 2, name: 'Blocked' }),
    ).toBeInTheDocument();
    rerender(group({ headingLevel: 3 }));
    expect(
      screen.getByRole('heading', { level: 3, name: 'Blocked' }),
    ).toBeInTheDocument();
  });

  it('falls back to an h2 for a level outside its range', () => {
    render(
      <TicketGroup
        title="Blocked"
        count={0}
        // @ts-expect-error outside the typed levels
        headingLevel={7}
      />,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Blocked' }),
    ).toBeInTheDocument();
  });

  it('shows the ticket count', () => {
    render(group());
    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('lists its rows', () => {
    render(group());
    expect(
      within(screen.getByRole('list')).getAllByRole('listitem'),
    ).toHaveLength(2);
  });

  it('shows the empty slot instead of an empty list', () => {
    render(
      <TicketGroup
        title="Blocked"
        count={0}
        emptyState={<p>No blocked tickets</p>}
      />,
    );
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByText('No blocked tickets')).toBeInTheDocument();
  });

  it('shows the empty slot when its rows come in an empty fragment', () => {
    const none: readonly string[] = [];
    render(
      <TicketGroup
        title="Blocked"
        count={0}
        emptyState={<p>No blocked tickets</p>}
      >
        <>{none.map((id) => ticket(id, id))}</>
      </TicketGroup>,
    );
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByText('No blocked tickets')).toBeInTheDocument();
  });

  it('renders its action and footer', () => {
    render(
      group({
        action: <Button variant="ghost">View only this</Button>,
        footer: <Button variant="ghost">Show 1 more</Button>,
      }),
    );
    expect(
      screen.getByRole('button', { name: 'View only this' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Show 1 more' }),
    ).toBeInTheDocument();
  });

  it('keeps the leading icon out of the accessibility tree', () => {
    render(
      group({ icon: <StatusIcon status="blocked" label="Blocked group" /> }),
    );
    expect(screen.queryByRole('img', { name: 'Blocked group' })).toBeNull();
  });
});

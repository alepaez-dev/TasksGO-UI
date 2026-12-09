import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BoardLaneHeader } from './BoardLaneHeader';

const jordan = { name: 'Jordan D.', initial: 'JD', isYou: true };
const sam = { name: 'Sam K.', initial: 'SK' };

describe('BoardLaneHeader', () => {
  it('names the lane with a heading', () => {
    const { rerender } = render(<BoardLaneHeader person={jordan} count={8} />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Jordan D.' }),
    ).toBeInTheDocument();
    rerender(<BoardLaneHeader person={jordan} count={8} headingLevel={3} />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Jordan D.' }),
    ).toBeInTheDocument();
  });

  it('marks the current user', () => {
    const { rerender } = render(<BoardLaneHeader person={jordan} count={8} />);
    expect(screen.getByText('You')).toBeInTheDocument();
    rerender(<BoardLaneHeader person={sam} count={6} />);
    expect(screen.queryByText('You')).toBeNull();
  });

  it('shows Unassigned when nobody is assigned', () => {
    render(<BoardLaneHeader person={null} count={5} />);
    expect(
      screen.getByRole('heading', { name: 'Unassigned' }),
    ).toBeInTheDocument();
  });

  it('shows the ticket count', () => {
    render(<BoardLaneHeader person={jordan} count={8} />);
    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('falls back to an h2 for a level outside its range', () => {
    render(
      <BoardLaneHeader
        person={jordan}
        count={8}
        // @ts-expect-error outside the typed levels
        headingLevel={7}
      />,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Jordan D.' }),
    ).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BoardColumnHeader } from './BoardColumnHeader';

describe('BoardColumnHeader', () => {
  it('is a button named by its status and count', () => {
    render(<BoardColumnHeader status="todo" label="Todo" count={3} />);
    expect(screen.getByRole('button', { name: 'Todo 3' })).toBeInTheDocument();
  });

  it('reports whether the column is expanded', () => {
    const { rerender } = render(
      <BoardColumnHeader status="todo" label="Todo" count={3} />,
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    rerender(
      <BoardColumnHeader status="todo" label="Todo" count={3} collapsed />,
    );
    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('keeps its name when collapsed', () => {
    render(
      <BoardColumnHeader
        status="backlog"
        label="Backlog"
        count={5}
        collapsed
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Backlog 5' }),
    ).toBeInTheDocument();
  });

  it('calls onClick when pressed', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <BoardColumnHeader
        status="todo"
        label="Todo"
        count={3}
        onClick={onClick}
      />,
    );
    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

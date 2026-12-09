import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { TicketTitleBlock } from './TicketTitleBlock';

describe('TicketTitleBlock', () => {
  it('renders the title as an h1', () => {
    render(<TicketTitleBlock title="Edge caching" />);
    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'Edge caching',
    });
    expect(heading).toBeInTheDocument();
  });

  it('renders all badges with their labels', () => {
    render(
      <TicketTitleBlock
        title="Edge caching"
        badges={[
          { label: 'In Progress', variant: 'progress' },
          { label: 'High Prio', variant: 'high' },
        ]}
      />,
    );
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('High Prio')).toBeInTheDocument();
  });

  it('renders the avatar slot when provided', () => {
    render(
      <TicketTitleBlock
        title="Edge caching"
        avatar={<span data-testid="avatar">JD</span>}
      />,
    );
    expect(screen.getByTestId('avatar')).toBeInTheDocument();
  });

  it('omits the meta row entirely when badges and avatar are both absent', () => {
    const { container } = render(<TicketTitleBlock title="Edge caching" />);
    expect(container.querySelectorAll('div').length).toBe(1);
  });

  it('renders the meta row when only badges are provided', () => {
    render(
      <TicketTitleBlock
        title="Edge caching"
        badges={[{ label: 'Done', variant: 'done' }]}
      />,
    );
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('renders the meta row when only avatar is provided', () => {
    render(
      <TicketTitleBlock
        title="Edge caching"
        avatar={<span data-testid="avatar">JD</span>}
      />,
    );
    expect(screen.getByTestId('avatar')).toBeInTheDocument();
  });

  it('forwards ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<TicketTitleBlock ref={ref} title="Edge caching" />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('merges custom className', () => {
    const { container } = render(
      <TicketTitleBlock title="Edge caching" className="custom" />,
    );
    expect(container.firstChild).toHaveClass('custom');
  });

  it('spreads additional HTML attributes', () => {
    render(<TicketTitleBlock title="Edge caching" data-testid="block" />);
    expect(screen.getByTestId('block')).toBeInTheDocument();
  });

  it('shows no Edit button when title editing is not wired', () => {
    render(<TicketTitleBlock title="Edge caching" />);
    expect(
      screen.queryByRole('button', { name: 'Edit' }),
    ).not.toBeInTheDocument();
  });

  it('enters edit mode and emits title changes when wired', async () => {
    const onTitleChange = vi.fn();
    const onTitleEditingChange = vi.fn();
    const { rerender } = render(
      <TicketTitleBlock
        title="Old"
        onTitleChange={onTitleChange}
        titleEditing={false}
        onTitleEditingChange={onTitleEditingChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onTitleEditingChange).toHaveBeenCalledWith(true);

    rerender(
      <TicketTitleBlock
        title="Old"
        onTitleChange={onTitleChange}
        titleEditing
        onTitleEditingChange={onTitleEditingChange}
      />,
    );
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Ticket title' }),
      'X',
    );
    expect(onTitleChange).toHaveBeenCalledWith('OldX');
  });

  it('renders the title at the requested heading level', () => {
    render(<TicketTitleBlock title="Edge caching" headingLevel={2} />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Edge caching' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
  });

  it('falls back to an h1 for a level outside its range', () => {
    render(
      <TicketTitleBlock
        title="Edge caching"
        // @ts-expect-error outside the typed levels
        headingLevel={5}
      />,
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Edge caching' }),
    ).toBeInTheDocument();
  });

  it('keeps the heading level when editable', () => {
    render(
      <TicketTitleBlock
        title="Edge caching"
        headingLevel={2}
        onTitleChange={() => {}}
        onTitleEditingChange={() => {}}
      />,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: /edge caching/i }),
    ).toBeInTheDocument();
  });
});

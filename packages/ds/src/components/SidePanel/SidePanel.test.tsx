import { createRef, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '../Checkbox';
import { Popover } from '../Popover';
import { SidePanel, type SidePanelProps } from './SidePanel';

type Overrides = Partial<
  Omit<SidePanelProps, 'aria-label' | 'aria-labelledby'>
>;

function panel({ children = <p>Body</p>, ...props }: Overrides = {}) {
  return (
    <SidePanel open aria-label="Ticket ENG-1055" onClose={() => {}} {...props}>
      {children}
    </SidePanel>
  );
}

function HoverCard() {
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(true);
  return (
    <>
      <button ref={anchorRef} type="button">
        Linked task
      </button>
      <Popover
        open={open}
        onOpenChange={setOpen}
        anchorRef={anchorRef}
        manageFocus={false}
        aria-label="Task card"
      >
        Card
      </Popover>
    </>
  );
}

function pageWithRow(overrides: Overrides = {}) {
  return (
    <>
      <button type="button">Row</button>
      {panel(overrides)}
    </>
  );
}

function pageWithoutPanel() {
  return (
    <>
      <button type="button">Row</button>
    </>
  );
}

describe('SidePanel', () => {
  it('renders nothing while closed', () => {
    render(panel({ open: false }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders a non-modal dialog with its leading, actions and body', () => {
    render(
      panel({
        leading: <span>ENG-1055</span>,
        actions: <button type="button">Copy link</button>,
      }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Ticket ENG-1055' });
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(within(dialog).getByText('ENG-1055')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Copy link' }),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Body')).toBeInTheDocument();
  });

  it('forwards its ref to the dialog element', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SidePanel ref={ref} open aria-label="Ticket ENG-1055" onClose={() => {}}>
        Body
      </SidePanel>,
    );
    expect(ref.current).toBe(screen.getByRole('dialog'));
  });

  it('closes from its close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(panel({ onClose, closeLabel: 'Close ticket' }));
    await user.click(screen.getByRole('button', { name: 'Close ticket' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on Escape pressed inside it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(panel({ onClose }));
    screen.getByRole('dialog').focus();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape a child already handled', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      panel({
        onClose,
        children: (
          <button
            type="button"
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.preventDefault();
            }}
          >
            Menu
          </button>
        ),
      }),
    );
    screen.getByRole('button', { name: 'Menu' }).focus();
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ignores Escape typed in a text input', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(panel({ onClose, children: <input aria-label="Title" /> }));
    screen.getByRole('textbox', { name: 'Title' }).focus();
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes on Escape from a checkbox inside it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      panel({ onClose, children: <Checkbox aria-label="Write the runbook" /> }),
    );
    screen.getByRole('checkbox', { name: 'Write the runbook' }).focus();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape typed in a textarea', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(panel({ onClose, children: <textarea aria-label="Notes" /> }));
    screen.getByRole('textbox', { name: 'Notes' }).focus();
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ignores Escape from content portaled out of it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      panel({
        onClose,
        children: createPortal(
          <button type="button">Portaled</button>,
          document.body,
        ),
      }),
    );
    screen.getByRole('button', { name: 'Portaled' }).focus();
    await user.keyboard('{Escape}');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('stays open when Escape dismisses a hover popover inside it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(panel({ onClose, children: <HoverCard /> }));
    screen.getByRole('button', { name: 'Linked task' }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Task card' })).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('moves focus to the panel when it opens', async () => {
    const { rerender } = render(panel({ open: false }));
    rerender(panel());
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
  });

  it('lets onOpened replace the default focus', async () => {
    const onOpened = vi.fn();
    const { rerender } = render(pageWithRow({ open: false }));
    const row = screen.getByRole('button', { name: 'Row' });
    row.focus();
    rerender(pageWithRow({ onOpened }));
    await waitFor(() => expect(onOpened).toHaveBeenCalledTimes(1));
    expect(row).toHaveFocus();
  });

  it('unmounts after closing, then calls onClosed', async () => {
    const onClosed = vi.fn();
    const { rerender } = render(panel({ onClosed }));
    rerender(panel({ open: false, onClosed }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it('moves focus to returnFocusTo when it closes', async () => {
    let row: HTMLElement | null = null;
    const returnFocusTo = () => row;
    const { rerender } = render(pageWithRow({ returnFocusTo }));
    row = screen.getByRole('button', { name: 'Row' });
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
    rerender(pageWithRow({ open: false, returnFocusTo }));
    expect(row).toHaveFocus();
  });

  it('returns focus to the element focused before it mounted open', async () => {
    const { rerender } = render(pageWithoutPanel());
    const row = screen.getByRole('button', { name: 'Row' });
    row.focus();
    rerender(pageWithRow());
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
    rerender(pageWithRow({ open: false }));
    expect(row).toHaveFocus();
  });

  it('moves focus to returnFocusTo when it unmounts while open', async () => {
    let row: HTMLElement | null = null;
    const returnFocusTo = () => row;
    const { rerender } = render(pageWithRow({ returnFocusTo }));
    row = screen.getByRole('button', { name: 'Row' });
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
    rerender(pageWithoutPanel());
    expect(row).toHaveFocus();
  });
});

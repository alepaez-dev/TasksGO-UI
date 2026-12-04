import { createRef, useRef, type ReactNode } from 'react';
import {
  render,
  screen,
  fireEvent,
  act,
  createEvent,
} from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Drawer } from '../Drawer';
import { Popover } from './Popover';

function OpenPopover({
  onOpenChange,
  children,
}: {
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={anchorRef}>Anchor</button>
      <Popover
        open
        onOpenChange={onOpenChange}
        anchorRef={anchorRef}
        aria-label="Popover"
      >
        {children}
      </Popover>
    </>
  );
}

function Harness({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const anchorRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={anchorRef}>Anchor</button>
      <Popover
        open={open}
        onOpenChange={onOpenChange}
        anchorRef={anchorRef}
        aria-label="Popover"
      >
        <div>Popover body</div>
      </Popover>
      <div data-testid="outside">Outside</div>
    </>
  );
}

describe('Popover', () => {
  it('renders nothing when open is false', () => {
    render(<Harness open={false} onOpenChange={() => {}} />);
    expect(screen.queryByText('Popover body')).not.toBeInTheDocument();
  });

  it('renders into a portal when open is true', () => {
    render(<Harness open={true} onOpenChange={() => {}} />);
    expect(screen.getByText('Popover body')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('calls onOpenChange(false) when Escape is pressed', () => {
    const onOpenChange = vi.fn();
    render(<Harness open={true} onOpenChange={onOpenChange} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('marks the Escape it handles so surfaces around it stay open', () => {
    render(<Harness open={true} onOpenChange={() => {}} />);
    const escape = createEvent.keyDown(document.body, { key: 'Escape' });
    fireEvent(document.body, escape);
    expect(escape.defaultPrevented).toBe(true);
  });

  it('lets its content handle Escape first', () => {
    const onOpenChange = vi.fn();
    render(
      <OpenPopover onOpenChange={onOpenChange}>
        <button
          type="button"
          onKeyDown={(e) => {
            if (e.key === 'Escape') e.preventDefault();
          }}
        >
          Cancel edit
        </button>
      </OpenPopover>,
    );
    const button = screen.getByRole('button', { name: 'Cancel edit' });
    button.focus();
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('closes on Escape from inside it when its content leaves the key alone', () => {
    const onOpenChange = vi.fn();
    render(
      <OpenPopover onOpenChange={onOpenChange}>
        <button type="button">Copy ID</button>
      </OpenPopover>,
    );
    const button = screen.getByRole('button', { name: 'Copy ID' });
    button.focus();
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('leaves Escape pressed in an open modal to the modal', () => {
    const onOpenChange = vi.fn();
    const onDrawerClose = vi.fn();
    render(
      <>
        <OpenPopover onOpenChange={onOpenChange}>Card</OpenPopover>
        <Drawer open onClose={onDrawerClose} aria-label="Task">
          <button type="button">Save task</button>
        </Drawer>
      </>,
    );
    const button = screen.getByRole('button', { name: 'Save task' });
    button.focus();
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(onDrawerClose).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('does not call onOpenChange when other keys are pressed', () => {
    const onOpenChange = vi.fn();
    render(<Harness open={true} onOpenChange={onOpenChange} />);
    fireEvent.keyDown(document, { key: 'Enter' });
    fireEvent.keyDown(document, { key: 'a' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('calls onOpenChange(false) when clicking outside', () => {
    const onOpenChange = vi.fn();
    render(<Harness open={true} onOpenChange={onOpenChange} />);
    fireEvent.pointerDown(screen.getByTestId('outside'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('does not call onOpenChange when clicking inside the popover', () => {
    const onOpenChange = vi.fn();
    render(<Harness open={true} onOpenChange={onOpenChange} />);
    fireEvent.pointerDown(screen.getByText('Popover body'));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('does not call onOpenChange when clicking the anchor', () => {
    const onOpenChange = vi.fn();
    render(<Harness open={true} onOpenChange={onOpenChange} />);
    fireEvent.pointerDown(screen.getByText('Anchor'));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('forwards ref to the dialog element', () => {
    const ref = createRef<HTMLDivElement>();
    function RefHarness() {
      const anchorRef = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={anchorRef}>Anchor</button>
          <Popover
            ref={ref}
            open={true}
            onOpenChange={() => {}}
            anchorRef={anchorRef}
            aria-label="Popover"
          >
            <div>Body</div>
          </Popover>
        </>
      );
    }
    render(<RefHarness />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current?.getAttribute('role')).toBe('dialog');
  });

  it('merges custom className', () => {
    function ClassHarness() {
      const anchorRef = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={anchorRef}>Anchor</button>
          <Popover
            open={true}
            onOpenChange={() => {}}
            anchorRef={anchorRef}
            className="custom"
            aria-label="Popover"
          >
            <div>Body</div>
          </Popover>
        </>
      );
    }
    render(<ClassHarness />);
    expect(screen.getByRole('dialog')).toHaveClass('custom');
  });

  it('unmounts the popover from the DOM when closed', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Harness open={true} onOpenChange={onOpenChange} />,
    );
    expect(screen.getByText('Popover body')).toBeInTheDocument();
    rerender(<Harness open={false} onOpenChange={onOpenChange} />);
    expect(screen.queryByText('Popover body')).not.toBeInTheDocument();
  });

  it('moves focus to the popover on open', () => {
    function FocusHarness() {
      const anchorRef = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={anchorRef}>Anchor</button>
          <Popover
            open={true}
            onOpenChange={() => {}}
            anchorRef={anchorRef}
            aria-label="Popover"
          >
            <div>Body</div>
          </Popover>
        </>
      );
    }
    render(<FocusHarness />);
    expect(document.activeElement).toBe(screen.getByRole('dialog'));
  });

  it('does not move focus to the popover when manageFocus is false', () => {
    function NoFocusHarness() {
      const anchorRef = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={anchorRef}>Anchor</button>
          <Popover
            open={true}
            onOpenChange={() => {}}
            anchorRef={anchorRef}
            manageFocus={false}
            aria-label="Popover"
          >
            <div>Body</div>
          </Popover>
        </>
      );
    }
    render(<NoFocusHarness />);
    expect(document.activeElement).not.toBe(screen.getByRole('dialog'));
  });

  it('returns focus to the previously focused element on close', () => {
    function FocusReturnHarness({ open }: { open: boolean }) {
      const anchorRef = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={anchorRef}>Anchor</button>
          <Popover
            open={open}
            onOpenChange={() => {}}
            anchorRef={anchorRef}
            aria-label="Popover"
          >
            <div>Body</div>
          </Popover>
        </>
      );
    }
    const { rerender } = render(<FocusReturnHarness open={false} />);
    const anchor = screen.getByText('Anchor');
    act(() => {
      anchor.focus();
    });
    expect(document.activeElement).toBe(anchor);
    rerender(<FocusReturnHarness open={true} />);
    // Popover took focus
    expect(document.activeElement).toBe(screen.getByRole('dialog'));
    rerender(<FocusReturnHarness open={false} />);
    // Focus returned
    expect(document.activeElement).toBe(anchor);
  });
});

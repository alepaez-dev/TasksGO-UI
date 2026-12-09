import { afterEach, describe, expect, it } from 'vitest';
import { isOpeningClick } from './isOpeningClick';

function mount(html: string): Element {
  document.body.innerHTML = html;
  return element('[data-container]');
}

function element(selector: string): Element {
  const found = document.querySelector(selector);
  if (found === null) throw new Error(`expected ${selector}`);
  return found;
}

function select(node: Node, collapsed: boolean): Selection {
  const selection = window.getSelection();
  if (selection === null) throw new Error('expected a selection');
  const range = document.createRange();
  range.selectNodeContents(node);
  if (collapsed) range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
  return selection;
}

afterEach(() => {
  window.getSelection()?.removeAllRanges();
  document.body.innerHTML = '';
});

describe('isOpeningClick', () => {
  it('opens on a click on plain content', () => {
    const container = mount('<div data-container><span>ENG-1</span></div>');
    expect(isOpeningClick(container, element('span'), null)).toBe(true);
  });

  it('does not open on a click on an interactive element inside', () => {
    const container = mount('<div data-container><button>Title</button></div>');
    expect(isOpeningClick(container, element('button'), null)).toBe(false);
  });

  it('opens even when an interactive ancestor wraps the container', () => {
    const container = mount(
      '<div role="button"><div data-container><span>ENG-1</span></div></div>',
    );
    expect(isOpeningClick(container, element('span'), null)).toBe(true);
  });

  it('does not open while text inside is selected', () => {
    const container = mount('<div data-container><span>ENG-1</span></div>');
    const span = element('span');
    expect(isOpeningClick(container, span, select(span, false))).toBe(false);
  });

  it('opens when the selection is collapsed', () => {
    const container = mount('<div data-container><span>ENG-1</span></div>');
    const span = element('span');
    expect(isOpeningClick(container, span, select(span, true))).toBe(true);
  });
});

import { Fragment, forwardRef, useMemo, type HTMLAttributes } from 'react';
import { astToJSX, RuleType, type MarkdownToJSX } from 'markdown-to-jsx/react';
import { cn } from '../../utils/cn';
import { sanitizeHref } from '../../utils/sanitizeHref';
import { linkRenderRule } from '../../utils/markdown/linkRenderRule';
import { textRenderRule } from '../../utils/markdown/textRenderRule';
import {
  buildHighlightPlan,
  type HighlightPlan,
} from '../../utils/markdown/highlightPlan';
import { parseScopeFence } from '../../utils/markdown/parseScopeBlock';
import { FootnoteFooter } from './blocks/FootnoteFooter';
import { ScopeBlock } from './blocks/ScopeBlock';
import styles from './Markdown.module.css';

export interface MarkdownProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> {
  source: string;
  query?: string;
  mentions?: readonly string[];
}

function buildOptions(
  plan: HighlightPlan,
  mentions: readonly string[],
): MarkdownToJSX.Options {
  const seen = new Map<string, number>();
  return {
    forceBlock: true,
    disableParsingRawHTML: true,
    wrapper: Fragment,
    overrides: {
      footer: {
        component: FootnoteFooter,
        props: { labelRanges: plan.byLabel },
      },
    },
    sanitizer: (value) => (sanitizeHref(value) === '#' ? null : value),
    renderRule(next, node, renderChildren, state) {
      if (node.type === RuleType.codeBlock) {
        const scope = parseScopeFence(node.lang, node.text);
        if (scope) return <ScopeBlock key={state.key} {...scope} />;
      }
      const text = textRenderRule(next, node, state, { plan, mentions, seen });
      if (text) return text;
      const link = linkRenderRule(node, renderChildren, state);
      if (link) return link;
      if (node.type === RuleType.gfmTask) {
        return (
          <input
            key={state.key}
            type="checkbox"
            checked={node.completed}
            readOnly
            aria-label={node.completed ? 'Completed' : 'Not completed'}
          />
        );
      }
      return next();
    },
  };
}

const NO_MENTIONS: readonly string[] = [];

export const Markdown = forwardRef<HTMLDivElement, MarkdownProps>(
  ({ source, query = '', mentions = NO_MENTIONS, className, ...rest }, ref) => {
    const { ast, plan } = useMemo(
      () => buildHighlightPlan(source, query),
      [source, query],
    );
    const rendered = useMemo(
      () =>
        astToJSX(ast as MarkdownToJSX.ASTNode[], buildOptions(plan, mentions)),
      [ast, plan, mentions],
    );
    return (
      <div ref={ref} className={cn(styles.prose, className)} {...rest}>
        {rendered}
      </div>
    );
  },
);

Markdown.displayName = 'Markdown';

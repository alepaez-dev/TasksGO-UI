import type { JestExpect } from '@jest/expect';
import type { TestRunnerConfig } from '@storybook/test-runner';

declare const expect: JestExpect;
import { getStoryContext } from '@storybook/test-runner';
import { injectAxe } from 'axe-playwright';
import type { Result } from 'axe-core';

function formatResults(results: Result[]): string {
  return results
    .map(
      (r) =>
        `  - [${r.impact}] ${r.id}: ${r.description} (${r.nodes.length} node(s))\n` +
        r.nodes
          .map((n) => {
            const reasons = [...n.any, ...n.all]
              .map((check) => check.message)
              .filter(Boolean)
              .join('; ');
            return `    HTML: ${n.html}\n    Why: ${reasons || 'no reason reported'}`;
          })
          .join('\n'),
    )
    .join('\n');
}

type ViewportSize = { width: number; height: number };

let defaultViewport: ViewportSize | null = null;

const config: TestRunnerConfig = {
  async preVisit(page, context) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await injectAxe(page);

    const storyContext = await getStoryContext(page, context);
    defaultViewport ??= page.viewportSize();
    const viewport =
      defaultViewport &&
      ((storyContext.parameters?.testViewport as ViewportSize | undefined) ??
        defaultViewport);
    const current = page.viewportSize();
    if (
      viewport &&
      (current?.width !== viewport.width || current?.height !== viewport.height)
    ) {
      await page.setViewportSize(viewport);
    }

    const viewportOpts = storyContext.parameters?.viewport?.options as
      | Record<string, { name?: string }>
      | undefined;
    const usesMobileViewportSet = viewportOpts?.responsive?.name === 'Default';

    if (usesMobileViewportSet) {
      await page
        .waitForSelector('html[data-ds-viewport-applied]', { timeout: 2000 })
        .catch(() => {});
    }
  },
  async postVisit(page, context) {
    await page.waitForLoadState('networkidle');

    const storyContext = await getStoryContext(page, context);
    const a11yRules = storyContext.parameters?.a11y?.config?.rules ?? [];
    const disabledRules = a11yRules
      .filter((r: { enabled: boolean }) => r.enabled === false)
      .map((r: { id: string }) => r.id);

    // region: component stories render without page landmarks — the app provides those
    const disabledRuleIds = new Set([...disabledRules, 'region']);

    const results = await page.evaluate(
      async ({ selector, disabledIds }) => {
        type AxeRun = (
          context: string,
          options: Record<string, unknown>,
        ) => Promise<{ violations: Result[]; incomplete: Result[] }>;

        const axe = (window as unknown as { axe: { run: AxeRun } }).axe;
        const rules = Object.fromEntries(
          (disabledIds as string[]).map((id) => [id, { enabled: false }]),
        );
        const opts = { rules, resultTypes: ['violations', 'incomplete'] };

        // Wait up to 5s for any in-progress addon axe run to finish before starting ours
        const maxWaitMs = 5000;
        const intervalMs = 100;
        let waited = 0;

        while (waited < maxWaitMs) {
          try {
            return await axe.run(selector, opts);
          } catch (e) {
            if (
              e instanceof Error &&
              e.message.includes('already running') &&
              waited + intervalMs <= maxWaitMs
            ) {
              await new Promise((r) => setTimeout(r, intervalMs));
              waited += intervalMs;
              continue;
            }
            throw e;
          }
        }

        return axe.run(selector, opts);
      },
      { selector: 'body', disabledIds: [...disabledRuleIds] },
    );

    if (results.violations.length > 0) {
      throw new Error(`A11y violations:\n${formatResults(results.violations)}`);
    }

    if (results.incomplete.length > 0) {
      throw new Error(
        `Inconclusive a11y checks:\n${formatResults(results.incomplete)}`,
      );
    }

    if (storyContext.parameters?.scrollLock) {
      const before = await page.evaluate(() => window.scrollY);
      await page.mouse.wheel(0, 500);
      const after = await page.evaluate(() => window.scrollY);
      expect(after).toBe(before);
    }
  },
};

export default config;

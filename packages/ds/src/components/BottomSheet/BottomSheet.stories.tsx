import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { withDefaultViewport } from '../../../.storybook/decorators';
import { mobileViewportOptions } from '../../../.storybook/preview';
import { BottomSheet } from './BottomSheet';
import { BottomTabBar } from '../BottomTabBar';
import { NavItem } from '../NavItem';
import { Avatar } from '../Avatar';
import { Icon } from '../Icon';
import { SectionHeader } from '../SectionHeader';
import { StatusDot } from '../StatusDot';
import { ProjectPicker, type ProjectPickerProject } from '../ProjectPicker';
import styles from './BottomSheet.stories.module.css';

const meta: Meta<typeof BottomSheet> = {
  title: 'Components/BottomSheet',
  component: BottomSheet,
  tags: ['autodocs'],
  argTypes: {
    fullHeight: {
      description:
        'Expands the sheet to fill the viewport (no rounded corners, no max-height). Use for search or full-screen takeovers.',
    },
    footer: {
      control: false,
      description:
        'Pinned below the scrolling content. Use for a composer or an action row that must stay reachable in a long sheet.',
    },
  },
  decorators: [withDefaultViewport('mobile')],
  parameters: {
    layout: 'fullscreen',
    viewport: { options: mobileViewportOptions },
    docs: {
      description: {
        component:
          'A modal dialog that slides up from the bottom edge. Content-driven height with a max-height cap. Closes via backdrop tap, Escape key, or drag-down gesture. Renders via a portal with focus trap and scroll lock. Use for mobile menus, action sheets, and contextual content that does not warrant a full-screen takeover.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof BottomSheet>;

function Wrapper({
  children,
}: {
  children: (open: boolean, toggle: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((prev) => !prev);
  return <>{children(open, toggle)}</>;
}

export const Default: Story = {
  render: () => (
    <Wrapper>
      {(open, toggle) => (
        <>
          <div style={{ padding: 24 }}>
            <button type="button" onClick={toggle}>
              Open sheet
            </button>
          </div>
          <BottomSheet open={open} onClose={toggle} aria-label="Demo sheet">
            <p style={{ margin: 0 }}>Sheet content goes here.</p>
          </BottomSheet>
        </>
      )}
    </Wrapper>
  ),
};

export const Open: Story = {
  render: () => (
    <BottomSheet open onClose={() => {}} aria-label="Demo sheet">
      <p style={{ margin: 0 }}>Sheet content goes here.</p>
    </BottomSheet>
  ),
};

export const WithFooter: Story = {
  render: () => (
    <BottomSheet
      open
      onClose={() => {}}
      aria-label="Sheet with a footer"
      footer={
        <div className={styles.footer}>
          <input
            className={styles.footerInput}
            placeholder="Comment…"
            aria-label="Comment"
          />
          <button type="button" className={styles.footerSend}>
            Send
          </button>
        </div>
      }
    >
      <ul className={styles.longList}>
        {Array.from({ length: 24 }, (_, index) => (
          <li key={index}>
            <button type="button" className={styles.longRow}>
              Scrolling row {index + 1}
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  ),
};

const moreMenuProjects: ProjectPickerProject[] = [
  {
    value: 'eng-core',
    label: 'Engineering Core',
    initial: 'E',
    avatarColor: 'var(--ds-color-avatar-tone-project-ocean)',
  },
  {
    value: 'mudatec',
    label: 'Mudatec',
    initial: 'M',
    avatarColor: 'var(--ds-color-avatar-tone-project-warm)',
  },
  {
    value: 'tasksgo',
    label: 'TasksGo',
    initial: 'T',
    avatarColor: 'var(--ds-color-avatar-tone-project-slate)',
  },
];

type MoreMenuView = 'menu' | 'picker';

function MoreMenuContent({
  onSwitchProject,
  projectLabel,
  projectInitial,
  projectColor,
}: {
  onSwitchProject: () => void;
  projectLabel: string;
  projectInitial: string;
  projectColor?: string;
}) {
  return (
    <>
      <div className={styles.section}>
        <SectionHeader headingLevel={3}>Project</SectionHeader>
        <button
          type="button"
          className={styles.projectRow}
          onClick={onSwitchProject}
        >
          <Avatar
            initial={projectInitial}
            variant="project"
            aria-label={projectLabel}
            tint={projectColor}
          />
          <span className={styles.projectLabel}>{projectLabel}</span>
          <Icon name="chevron_right" size="sm" />
        </button>
      </div>

      <div className={styles.section}>
        <SectionHeader headingLevel={3}>Account</SectionHeader>
        <div className={styles.profileRow}>
          <Avatar initial="AP" variant="profile" aria-label="Ale Paez" />
          <div className={styles.nameBlock}>
            <span className={styles.name}>Ale Paez</span>
            <span className={styles.email}>ale@example.com</span>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <SectionHeader headingLevel={3}>Workspace</SectionHeader>
        <nav aria-label="Workspace navigation" className={styles.workspaceNav}>
          <NavItem icon="settings" label="Settings" href="#settings" />
          <NavItem icon="help" label="Support" href="#support" />
        </nav>
      </div>

      <div>
        <SectionHeader headingLevel={3}>System Status</SectionHeader>
        <div className={styles.statusRow}>
          <StatusDot variant="active" label="Operational" />
          <span className={styles.statusLabel}>Stable</span>
        </div>
      </div>
    </>
  );
}

function MoreMenuWithPicker({
  projects = moreMenuProjects,
}: {
  projects?: ProjectPickerProject[];
}) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<MoreMenuView>('menu');
  const [project, setProject] = useState('eng-core');
  const [query, setQuery] = useState('');

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (!next) {
      setView('menu');
      setQuery('');
    }
  };

  const activeProject = projects.find((p) => p.value === project);

  return (
    <>
      <BottomTabBar aria-label="Main navigation">
        <NavItem
          icon="task_alt"
          activeIcon="check_circle"
          label="Tasks"
          href="#tasks"
          orientation="vertical"
          active
        />
        <NavItem
          icon="confirmation_number"
          activeIcon="confirmation_number_filled"
          label="Tickets"
          href="#tickets"
          orientation="vertical"
        />
        <NavItem
          icon="description"
          activeIcon="description_filled"
          label="Docs"
          href="#docs"
          orientation="vertical"
        />
        <NavItem
          icon="more_horiz"
          label="More"
          href="#more"
          orientation="vertical"
          onClick={(e) => {
            e.preventDefault();
            toggle();
          }}
        />
      </BottomTabBar>
      <BottomSheet
        open={open}
        onClose={toggle}
        aria-label={view === 'menu' ? 'More menu' : 'Switch project'}
      >
        <div style={{ overflowX: 'clip' }}>
          <div
            className={styles.slider}
            style={{
              transform:
                view === 'picker' ? 'translateX(-100%)' : 'translateX(0)',
            }}
          >
            <div className={styles.panel} inert={view !== 'menu' || undefined}>
              <MoreMenuContent
                onSwitchProject={() => setView('picker')}
                projectLabel={activeProject?.label ?? ''}
                projectInitial={activeProject?.initial ?? ''}
                projectColor={activeProject?.avatarColor}
              />
            </div>
            <div
              className={styles.panel}
              inert={view !== 'picker' || undefined}
            >
              {view === 'picker' && (
                <ProjectPicker
                  projects={projects}
                  value={project}
                  onSelect={setProject}
                  onBack={() => {
                    setView('menu');
                    setQuery('');
                  }}
                  query={query}
                  onQueryChange={setQuery}
                />
              )}
            </div>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}

export const MoreMenu: Story = {
  render: () => <MoreMenuWithPicker />,
};

const manyProjects: ProjectPickerProject[] = [
  {
    value: 'eng-core',
    label: 'Engineering Core',
    initial: 'E',
    avatarColor: 'var(--ds-color-avatar-tone-project-ocean)',
  },
  {
    value: 'mudatec',
    label: 'Mudatec',
    initial: 'M',
    avatarColor: 'var(--ds-color-avatar-tone-project-warm)',
  },
  {
    value: 'tasksgo',
    label: 'TasksGo',
    initial: 'T',
    avatarColor: 'var(--ds-color-avatar-tone-project-slate)',
  },
  {
    value: 'atlas',
    label: 'Atlas Platform',
    initial: 'A',
    avatarColor: 'var(--ds-color-avatar-tone-project-moss)',
  },
  {
    value: 'beacon',
    label: 'Beacon Analytics',
    initial: 'B',
    avatarColor: 'var(--ds-color-avatar-tone-project-bronze)',
  },
  {
    value: 'coral',
    label: 'Coral Design System',
    initial: 'C',
    avatarColor: 'var(--ds-color-avatar-tone-project-clay)',
  },
  {
    value: 'delta',
    label: 'Delta Infra',
    initial: 'D',
    avatarColor: 'var(--ds-color-avatar-tone-project-steel-dark)',
  },
  {
    value: 'echo',
    label: 'Echo Notifications',
    initial: 'E',
    avatarColor: 'var(--ds-color-avatar-tone-project-violet)',
  },
  {
    value: 'falcon',
    label: 'Falcon Deploys',
    initial: 'F',
    avatarColor: 'var(--ds-color-avatar-tone-project-fern)',
  },
  {
    value: 'granite',
    label: 'Granite Storage',
    initial: 'G',
    avatarColor: 'var(--ds-color-avatar-tone-project-sand)',
  },
  {
    value: 'harbor',
    label: 'Harbor Gateway',
    initial: 'H',
    avatarColor: 'var(--ds-color-avatar-tone-project-indigo)',
  },
  {
    value: 'iris',
    label: 'Iris Identity',
    initial: 'I',
    avatarColor: 'var(--ds-color-avatar-tone-project-teal)',
  },
  {
    value: 'jade',
    label: 'Jade Observability',
    initial: 'J',
    avatarColor: 'var(--ds-color-avatar-tone-project-mauve)',
  },
  {
    value: 'kite',
    label: 'Kite Mobile',
    initial: 'K',
    avatarColor: 'var(--ds-color-avatar-tone-project-denim)',
  },
  {
    value: 'lunar',
    label: 'Lunar Billing',
    initial: 'L',
    avatarColor: 'var(--ds-color-avatar-tone-project-orchid)',
  },
];

export const MoreMenuManyProjects: Story = {
  render: () => <MoreMenuWithPicker projects={manyProjects} />,
};

function LongContent() {
  return (
    <>
      {Array.from({ length: 20 }, (_, i) => (
        <div key={i} className={styles.section}>
          Item {i + 1}
        </div>
      ))}
    </>
  );
}

export const WithLongContent: Story = {
  render: () => (
    <Wrapper>
      {(open, toggle) => (
        <>
          <div style={{ padding: 24 }}>
            <button type="button" onClick={toggle}>
              Open sheet with scrollable content
            </button>
          </div>
          <BottomSheet
            open={open}
            onClose={toggle}
            aria-label="Scrollable sheet"
          >
            <LongContent />
          </BottomSheet>
        </>
      )}
    </Wrapper>
  ),
};

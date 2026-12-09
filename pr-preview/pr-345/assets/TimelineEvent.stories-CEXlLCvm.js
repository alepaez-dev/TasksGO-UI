import{j as e}from"./jsx-runtime-u17CrQMm.js";import{T as p}from"./TimelineEvent-h2_qt6Yi.js";import{f as h}from"./timelineFeed.module-Djjimaa1.js";import{B as u}from"./Badge-UDKXVImP.js";import{i as f}from"./Icon-C0sGfABl.js";import"./iframe-jB6HINc0.js";import"./preload-helper-u-PNJ61x.js";import"./cn-2dOUpm6k.js";const w=Object.keys(f),D={title:"Components/TimelineEvent",component:p,tags:["autodocs"],parameters:{docs:{description:{component:'A single event row in an activity timeline. Renders an `<li>` — wrap rows in a `<ul>`, which owns the spacing between them via `gap`; the row adds no margin of its own. `standalone` (default) draws the spine marker and reserves the left gutter; `nested` omits both and must sit inside a group container that supplies the indent, so it renders flush left on its own. Pass `onPin` to render the pin button — its presence is the trigger. `pinned` draws the highlight ring and is mutually exclusive with `onPin`: a pinned row carries no control, because unpinning happens in the feed’s "Clear pin" banner.'}}},argTypes:{icon:{control:"select",options:w},variant:{control:"inline-radio",options:["standalone","nested","badge"]},muted:{control:"boolean"},pinned:{control:"boolean"}},args:{icon:"schedule",timestamp:"22h ago",children:"changed status"},decorators:[(g,v)=>{const m=v.args.variant==="badge";return e.jsxs("ul",{className:h.timelineFeed,style:{width:m?340:560},children:[!m&&e.jsx("li",{className:h.spine,"aria-hidden":"true"}),e.jsx(g,{})]})}]},n={},s={args:{children:e.jsxs(e.Fragment,{children:["changed status ",e.jsx(u,{variant:"todo",children:"To Do"})," →"," ",e.jsx(u,{variant:"progress",children:"In Progress"})]})}},t={args:{variant:"nested",timestamp:"1d 8h ago"},parameters:{docs:{description:{story:"Shown flush left on purpose: a nested row carries no indent of its own. TimelineGroup supplies it, so this sits 50px left of a standalone row here. See ComposedRun for the assembled shape."}}}},a={args:{variant:"nested",timestamp:void 0},parameters:{docs:{description:{story:"Omit `timestamp` when the row sits inside a group whose header already carries one."}}}},r={args:{variant:"nested",muted:!0,icon:"task_alt",children:"Build #1847 triggered automatically",timestamp:"1d 8h ago"},parameters:{docs:{description:{story:"De-emphasis via italic and a smaller size, keeping `text-secondary`. Used in the activity feed for automated events that happened inside a person’s run: present for context, but not one of their updates."}}}},i={args:{icon:"tag",children:"added label",onPin:()=>{}}},o={args:{icon:"tag",children:"added label",pinned:!0}},d={render:()=>e.jsxs(e.Fragment,{children:[e.jsxs(p,{icon:"person",timestamp:"22h ago",children:[e.jsx("b",{children:"Alex M."})," assigned this ticket to ",e.jsx("b",{children:"Jordan D."})]}),e.jsx("li",{style:{listStyle:"none"},children:e.jsxs("ul",{style:{listStyle:"none",margin:0,padding:0,display:"flex",flexDirection:"column",gap:"var(--ds-space-timeline-event-row-gap)",paddingLeft:"calc(var(--ds-space-timeline-event-gutter) + var(--ds-space-timeline-event-content-indent))"},children:[e.jsx(p,{variant:"nested",icon:"schedule",children:"changed status"}),e.jsx(p,{variant:"nested",icon:"tag",children:"added label"})]})})]}),parameters:{docs:{description:{story:"The alignment contract: a nested row carries no indent of its own, so its icon must land in the same column as a standalone row’s. Nothing asserts this — it is only visible here."}}}},c={args:{icon:"person",children:"assigned this ticket to Jordan D. and added Mike R., Alex M. and three others as watchers"}},l={args:{variant:"badge",icon:"schedule",children:"changed status",timestamp:"3h ago"},parameters:{docs:{description:{story:"For feeds with no spine — the narrow-screen Activity tab. The icon becomes the row’s marker, sitting in a filled circle in its own column, so a row still reads as an event without a continuous line to hang off."}}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:"{}",...n.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    children: <>
        changed status <Badge variant="todo">To Do</Badge> →{' '}
        <Badge variant="progress">In Progress</Badge>
      </>
  }
}`,...s.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'nested',
    timestamp: '1d 8h ago'
  },
  parameters: {
    docs: {
      description: {
        story: 'Shown flush left on purpose: a nested row carries no indent of its own. TimelineGroup supplies it, so this sits 50px left of a standalone row here. See ComposedRun for the assembled shape.'
      }
    }
  }
}`,...t.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'nested',
    timestamp: undefined
  },
  parameters: {
    docs: {
      description: {
        story: 'Omit \`timestamp\` when the row sits inside a group whose header already carries one.'
      }
    }
  }
}`,...a.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'nested',
    muted: true,
    icon: 'task_alt',
    children: 'Build #1847 triggered automatically',
    timestamp: '1d 8h ago'
  },
  parameters: {
    docs: {
      description: {
        story: 'De-emphasis via italic and a smaller size, keeping \`text-secondary\`. Used in the activity feed for automated events that happened inside a person’s run: present for context, but not one of their updates.'
      }
    }
  }
}`,...r.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    icon: 'tag',
    children: 'added label',
    onPin: () => {}
  }
}`,...i.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    icon: 'tag',
    children: 'added label',
    pinned: true
  }
}`,...o.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  render: () => <>
      <TimelineEvent icon="person" timestamp="22h ago">
        <b>Alex M.</b> assigned this ticket to <b>Jordan D.</b>
      </TimelineEvent>
      <li style={{
      listStyle: 'none'
    }}>
        <ul style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-space-timeline-event-row-gap)',
        paddingLeft: 'calc(var(--ds-space-timeline-event-gutter) + var(--ds-space-timeline-event-content-indent))'
      }}>
          <TimelineEvent variant="nested" icon="schedule">
            changed status
          </TimelineEvent>
          <TimelineEvent variant="nested" icon="tag">
            added label
          </TimelineEvent>
        </ul>
      </li>
    </>,
  parameters: {
    docs: {
      description: {
        story: 'The alignment contract: a nested row carries no indent of its own, so its icon must land in the same column as a standalone row’s. Nothing asserts this — it is only visible here.'
      }
    }
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    icon: 'person',
    children: 'assigned this ticket to Jordan D. and added Mike R., Alex M. and three others as watchers'
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'badge',
    icon: 'schedule',
    children: 'changed status',
    timestamp: '3h ago'
  },
  parameters: {
    docs: {
      description: {
        story: 'For feeds with no spine — the narrow-screen Activity tab. The icon becomes the row’s marker, sitting in a filled circle in its own column, so a row still reads as an event without a continuous line to hang off.'
      }
    }
  }
}`,...l.parameters?.docs?.source}}};const P=["Default","WithChangeChips","Nested","WithoutTimestamp","Muted","Pinnable","Pinned","ComposedRun","LongContentWraps","BadgeMarker"];export{l as BadgeMarker,d as ComposedRun,n as Default,c as LongContentWraps,r as Muted,t as Nested,i as Pinnable,o as Pinned,s as WithChangeChips,a as WithoutTimestamp,P as __namedExportsOrder,D as default};

import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as y}from"./iframe-jB6HINc0.js";import{T as b}from"./TimelineGroup-SIENHMzZ.js";import{f as o}from"./timelineFeed.module-Djjimaa1.js";import{T as t}from"./TimelineEvent-h2_qt6Yi.js";import{B as g}from"./Badge-UDKXVImP.js";import"./preload-helper-u-PNJ61x.js";import"./cn-2dOUpm6k.js";import"./Icon-C0sGfABl.js";const L={title:"Components/TimelineGroup",component:b,tags:["autodocs"],render:a=>e.jsx(j,{...a},String(a.open)),parameters:{docs:{description:{component:'A collapsed run of consecutive events by one person, or of automated events with no person behind them. Renders an `<li>` — wrap it in the feed’s `<ul>`. Takes `TimelineEvent` rows as children rather than data, so the page decides which are muted, pinned or highlighted. `count` is the actions belonging to whoever the run is attributed to — use `countActions(group)`. For a person that excludes system extras, so eight updates plus an automated build reads "8 updates" over nine rows; a run with no person behind it counts every row, reading "4 system events". Rows are unmounted while collapsed, not hidden. Long runs are capped by the page, which passes `moreLabel` and `onMoreToggle`.'}}},argTypes:{count:{control:{type:"number",min:1}},summary:{control:"text"},meta:{control:"text"},open:{control:"boolean"},matchLabel:{control:"text"},moreLabel:{control:"text"},children:{control:!1}},args:{count:2,summary:"Jordan D. performed 2 updates",meta:"· labels, sprint · 1d 2h ago",open:!1},decorators:[(a,n)=>{const r=n.args.variant==="badge";return e.jsxs("ul",{className:r?o.timelineFeed:`${o.timelineFeed} ${o.boxed}`,style:{width:r?340:620},children:[!r&&e.jsx("li",{className:o.spine,"aria-hidden":"true"}),e.jsx(a,{})]})}]},s=e.jsxs(e.Fragment,{children:[e.jsxs(t,{variant:"nested",icon:"tag",timestamp:"1d 2h ago",children:["added label ",e.jsx(g,{variant:"progress",children:"needs-qa"})]}),e.jsxs(t,{variant:"nested",icon:"schedule",timestamp:"1d 2h ago",children:["set sprint to ",e.jsx(g,{variant:"progress",children:"Q1-W4-INFRA"})]})]});function j({moreLabel:a,...n}){const[r,w]=y.useState(n.open),[v,x]=y.useState(!1),f=a===void 0?{}:{moreLabel:v?"Show less":a,onMoreToggle:()=>x(T=>!T),moreExpanded:v};return e.jsxs(b,{...n,...f,open:r,onOpenChange:w,children:[n.children,v&&e.jsxs(t,{variant:"nested",icon:"person",timestamp:"1d 8h ago",children:["added ",e.jsx("b",{children:"Mike R."})," as a watcher"]})]})}const i={args:{children:s},parameters:{docs:{description:{story:"The default resting state: a run stays closed until asked."}}}},d={args:{open:!0,children:s}},c={args:{open:!0,count:2,summary:"Jordan D. performed 2 updates",meta:"· status, description · 1d 8h ago",children:e.jsxs(e.Fragment,{children:[e.jsxs(t,{variant:"nested",icon:"schedule",timestamp:"1d 8h ago",children:["changed status ",e.jsx(g,{variant:"todo",children:"To Do"})," →"," ",e.jsx(g,{variant:"progress",children:"In Progress"})]}),e.jsx(t,{variant:"nested",muted:!0,icon:"task_alt",timestamp:"1d 8h ago",children:"Build #1847 triggered automatically"}),e.jsx(t,{variant:"nested",icon:"edit",timestamp:"1d 8h ago",children:"updated the description"})]})},parameters:{docs:{description:{story:'The count says 2, not 3. The automated build happened inside Jordan’s run and is shown for context, but it is not one of his updates — matching the mockup, whose pill reads "8 updates" over nine rows.'}}}},m={args:{open:!0,count:9,summary:"Jordan D. performed 9 updates",meta:"· status, description, labels · 1d 8h ago",moreLabel:"Show 5 more",children:s}},p={args:{open:!0,matchLabel:"1 of 2 match",children:s},parameters:{docs:{description:{story:"While a search is active, a group holding a match expands and reports how many of its rows matched."}}}},l={args:{open:!1,summary:"Bartholomew Featherstonehaugh-Wellesley performed 14 updates",meta:"· status, description, labels, sprint, priority · 1d 8h ago",children:s},parameters:{docs:{description:{story:"Both slots truncate rather than wrap: the pill is a stadium and only reads as one on a single line. The meta gives way before the actor and the action do, and the count, chevron and match chip never shrink."}}}},h={args:{open:!0,count:4,summary:"4 system events",meta:"· CI, deploys, QA runs · 20m ago",children:e.jsxs(e.Fragment,{children:[e.jsxs(t,{variant:"nested",icon:"task_alt",timestamp:"34m ago",children:["Build ",e.jsx("b",{children:"#1847"})," passed on ",e.jsx("b",{children:"QA-01"})]}),e.jsxs(t,{variant:"nested",icon:"science",timestamp:"28m ago",children:["QA scenario ",e.jsx("b",{children:"TC-412"})," marked Failed"]}),e.jsxs(t,{variant:"nested",icon:"file_upload",timestamp:"24m ago",children:["Deployed ",e.jsx("b",{children:"edge-gateway-service"})," to ",e.jsx("b",{children:"QA-02"})]}),e.jsxs(t,{variant:"nested",icon:"image",timestamp:"20m ago",children:["Evidence ",e.jsx("b",{children:"rate_429.png"})," attached to TC-412"]})]})},parameters:{docs:{description:{story:'A run with no person behind it is never attributed to one: it reads "4 system events", not a bot’s name. `ActivityGroup.actor` holds whichever bot happened to be first, so naming it would credit a deploy to CI.'}}}},u={args:{variant:"badge",count:8,summary:e.jsxs(e.Fragment,{children:[e.jsx("b",{children:"Jordan D."})," performed 8 updates"]}),meta:"· status, description, labels · 3h ago",open:!1,children:s},parameters:{docs:{description:{story:"For feeds with no spine — the narrow-screen Activity tab. The count leaves the pill and becomes the row’s marker, so a run still reads as one unit without a line connecting it to its neighbours. The disclosure contract is unchanged: rows stay unmounted while collapsed."}}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    children: twoRows
  },
  parameters: {
    docs: {
      description: {
        story: 'The default resting state: a run stays closed until asked.'
      }
    }
  }
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    children: twoRows
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    count: 2,
    summary: 'Jordan D. performed 2 updates',
    meta: '· status, description · 1d 8h ago',
    children: <>
        <TimelineEvent variant="nested" icon="schedule" timestamp="1d 8h ago">
          changed status <Badge variant="todo">To Do</Badge> →{' '}
          <Badge variant="progress">In Progress</Badge>
        </TimelineEvent>
        <TimelineEvent variant="nested" muted icon="task_alt" timestamp="1d 8h ago">
          Build #1847 triggered automatically
        </TimelineEvent>
        <TimelineEvent variant="nested" icon="edit" timestamp="1d 8h ago">
          updated the description
        </TimelineEvent>
      </>
  },
  parameters: {
    docs: {
      description: {
        story: 'The count says 2, not 3. The automated build happened inside Jordan’s run and is shown for context, but it is not one of his updates — matching the mockup, whose pill reads "8 updates" over nine rows.'
      }
    }
  }
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    count: 9,
    summary: 'Jordan D. performed 9 updates',
    meta: '· status, description, labels · 1d 8h ago',
    moreLabel: 'Show 5 more',
    children: twoRows
  }
}`,...m.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    matchLabel: '1 of 2 match',
    children: twoRows
  },
  parameters: {
    docs: {
      description: {
        story: 'While a search is active, a group holding a match expands and reports how many of its rows matched.'
      }
    }
  }
}`,...p.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    open: false,
    summary: 'Bartholomew Featherstonehaugh-Wellesley performed 14 updates',
    meta: '· status, description, labels, sprint, priority · 1d 8h ago',
    children: twoRows
  },
  parameters: {
    docs: {
      description: {
        story: 'Both slots truncate rather than wrap: the pill is a stadium and only reads as one on a single line. The meta gives way before the actor and the action do, and the count, chevron and match chip never shrink.'
      }
    }
  }
}`,...l.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    open: true,
    count: 4,
    summary: '4 system events',
    meta: '· CI, deploys, QA runs · 20m ago',
    children: <>
        <TimelineEvent variant="nested" icon="task_alt" timestamp="34m ago">
          Build <b>#1847</b> passed on <b>QA-01</b>
        </TimelineEvent>
        <TimelineEvent variant="nested" icon="science" timestamp="28m ago">
          QA scenario <b>TC-412</b> marked Failed
        </TimelineEvent>
        <TimelineEvent variant="nested" icon="file_upload" timestamp="24m ago">
          Deployed <b>edge-gateway-service</b> to <b>QA-02</b>
        </TimelineEvent>
        <TimelineEvent variant="nested" icon="image" timestamp="20m ago">
          Evidence <b>rate_429.png</b> attached to TC-412
        </TimelineEvent>
      </>
  },
  parameters: {
    docs: {
      description: {
        story: 'A run with no person behind it is never attributed to one: it reads "4 system events", not a bot’s name. \`ActivityGroup.actor\` holds whichever bot happened to be first, so naming it would credit a deploy to CI.'
      }
    }
  }
}`,...h.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'badge',
    count: 8,
    summary: <>
        <b>Jordan D.</b> performed 8 updates
      </>,
    meta: '· status, description, labels · 3h ago',
    open: false,
    children: twoRows
  },
  parameters: {
    docs: {
      description: {
        story: 'For feeds with no spine — the narrow-screen Activity tab. The count leaves the pill and becomes the row’s marker, so a run still reads as one unit without a line connecting it to its neighbours. The disclosure contract is unchanged: rows stay unmounted while collapsed.'
      }
    }
  }
}`,...u.parameters?.docs?.source}}};const _=["Collapsed","Open","WithSystemExtra","Capped","Matching","LongSummary","SystemOnly","BadgeMarker"];export{u as BadgeMarker,m as Capped,i as Collapsed,l as LongSummary,p as Matching,d as Open,h as SystemOnly,c as WithSystemExtra,_ as __namedExportsOrder,L as default};

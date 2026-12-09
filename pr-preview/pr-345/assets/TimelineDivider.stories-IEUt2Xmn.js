import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as T}from"./iframe-jB6HINc0.js";import{T as p}from"./TimelineDivider-wezl8xjm.js";import{f as u}from"./timelineFeed.module-Djjimaa1.js";import{T as a}from"./TimelineEvent-h2_qt6Yi.js";import{B as g}from"./Badge-UDKXVImP.js";import{T as x}from"./TimelineGroup-SIENHMzZ.js";import"./preload-helper-u-PNJ61x.js";import"./cn-2dOUpm6k.js";import"./Icon-C0sGfABl.js";const v="2026-01-13T09:12:00.000Z",f="2026-01-14T08:30:00.000Z",D="2026-01-06T15:45:00.000Z",j="2025-11-02T10:20:00.000Z",F={title:"Components/TimelineDivider",component:p,tags:["autodocs"],parameters:{docs:{description:{component:'Marks a break in the activity feed. Renders an `<li>`, so it drops straight into the feed’s `<ul>` alongside `TimelineEvent` and `TimelineGroup`. Its props mirror the divider nodes `withDividers` emits, so a page can spread one in: `<TimelineDivider {...node} />`. A day divider reads "Jan 13 · Yesterday", falling back to the date alone once a day is older than yesterday. A gap divider reports the time skipped and is worded without direction — dividers are recomputed for the active sort, so "later" would be wrong under newest-first. The hairline and the spine use `border-default`; the markers sit one step up on `border-medium`. The feed reads as one thread because the spine is continuous, and the markers punctuate it without the line itself having to carry weight.'}}},argTypes:{type:{control:"inline-radio",options:["dayDivider","gapDivider"]},at:{control:"text"},relative:{control:"select",options:["today","yesterday","none (older)"],mapping:{today:"today",yesterday:"yesterday","none (older)":null}},sameYear:{control:"boolean"},durationMs:{control:"number"},headingLevel:{control:"inline-radio",options:[2,3,4,5,6]},locale:{control:"select",options:["en-US","en-GB","de-DE","ja-JP"]},inset:{control:"inline-radio",options:["spine","none"],description:"Left padding. `spine` clears the gutter a standalone timeline row reserves; `none` runs the rule full-bleed, which is what the badge-variant feeds use."}},args:{type:"dayDivider",at:v,relative:"yesterday"},decorators:[h=>e.jsxs("ul",{className:`${u.timelineFeed} ${u.boxed}`,style:{width:620},children:[e.jsx("li",{className:u.spine,"aria-hidden":"true"}),e.jsx(h,{})]})]},t={},s={args:{at:f,relative:"today"}},n={args:{at:D,relative:null},parameters:{docs:{description:{story:"Anything older than yesterday has no relative name, so the date stands alone — no trailing separator with nothing after it."}}}},o={args:{at:j,relative:null,sameYear:!1},parameters:{docs:{description:{story:'Once a day falls outside the current year the heading names it, because `relative` is null this far back and two "Jan 13"s a year apart would otherwise be identical. `withDividers` decides this and reports it as `sameYear` — the component never reads the clock.'}}}},i={args:{inset:"none"},parameters:{docs:{description:{story:"No gutter to clear, so the rule starts at the feed edge. Pair this with the `badge` variants of TimelineEvent and TimelineGroup, which carry no spine."}}}},d={args:{type:"gapDivider",durationMs:14400*1e3},parameters:{docs:{description:{story:'Emitted when consecutive nodes sit `gapMs` apart within the same day — across a day the day divider already marks the break. The unit is attributive, so it stays singular: "4 hour gap", not "4 hours gap".'}}}},c={args:{type:"gapDivider",durationMs:2700*1e3},parameters:{docs:{description:{story:"`GAP_DIVIDER_MS` defaults to four hours, but `withDividers` takes a `gapMs` override, so sub-hour gaps reach this component in real feeds."}}}},y=[{id:"a",count:8,summary:"Jordan D. performed 8 updates",meta:"· status, description, labels · 1d 8h ago"},{id:"b",count:2,summary:"Jordan D. performed 2 updates",meta:"· labels, sprint · 1d 2h ago"},{id:"c",count:2,summary:"Jordan D. performed 2 updates",meta:"· status, description · 23h ago"}];function E(){const[h,b]=T.useState(null),m=r=>e.jsxs(x,{count:r.count,summary:e.jsxs(e.Fragment,{children:[e.jsx("b",{children:"Jordan D."})," performed ",r.count," updates"]}),meta:r.meta,open:h===r.id,onOpenChange:w=>b(w?r.id:null),children:[e.jsxs(a,{variant:"nested",icon:"schedule",timestamp:"1d 8h ago",children:["changed status ",e.jsx(g,{variant:"todo",children:"To Do"})," →"," ",e.jsx(g,{variant:"progress",children:"In Progress"})]}),e.jsx(a,{variant:"nested",icon:"edit",timestamp:"1d 8h ago",children:"updated the description"})]});return e.jsxs(e.Fragment,{children:[e.jsx(p,{type:"dayDivider",at:v,relative:"yesterday"}),m(y[0]),e.jsx(p,{type:"gapDivider",durationMs:360*60*1e3}),m(y[1]),m(y[2]),e.jsxs(a,{icon:"person",timestamp:"22h ago",children:[e.jsx("b",{children:"Alex M."})," assigned ticket to ",e.jsx("b",{children:"Jordan D."})]}),e.jsxs(a,{icon:"tag",timestamp:"21h ago",children:[e.jsx("b",{children:"Jordan D."})," added label"," ",e.jsx(g,{variant:"progress",children:"edge-cache"})]}),e.jsx(p,{type:"dayDivider",at:f,relative:"today"}),e.jsxs(a,{icon:"comment_filled",timestamp:"4h ago",children:[e.jsx("b",{children:"Jordan D."})," commented"]})]})}const l={render:()=>e.jsx(E,{}),parameters:{docs:{description:{story:"A day heading anchors left; a gap sits centred between two rules, because it names a distance rather than a place. The runs are collapsed — click one to open it. The alignment contract is visible here too: every divider label, row icon and group pill shares one 50px column."}}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:"{}",...t.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    at: TODAY,
    relative: 'today'
  }
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    at: LAST_WEEK,
    relative: null
  },
  parameters: {
    docs: {
      description: {
        story: 'Anything older than yesterday has no relative name, so the date stands alone — no trailing separator with nothing after it.'
      }
    }
  }
}`,...n.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    at: LAST_YEAR,
    relative: null,
    sameYear: false
  },
  parameters: {
    docs: {
      description: {
        story: 'Once a day falls outside the current year the heading names it, because \`relative\` is null this far back and two "Jan 13"s a year apart would otherwise be identical. \`withDividers\` decides this and reports it as \`sameYear\` — the component never reads the clock.'
      }
    }
  }
}`,...o.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    inset: 'none'
  },
  parameters: {
    docs: {
      description: {
        story: 'No gutter to clear, so the rule starts at the feed edge. Pair this with the \`badge\` variants of TimelineEvent and TimelineGroup, which carry no spine.'
      }
    }
  }
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'gapDivider',
    durationMs: 4 * 60 * 60 * 1000
  },
  parameters: {
    docs: {
      description: {
        story: 'Emitted when consecutive nodes sit \`gapMs\` apart within the same day — across a day the day divider already marks the break. The unit is attributive, so it stays singular: "4 hour gap", not "4 hours gap".'
      }
    }
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    type: 'gapDivider',
    durationMs: 45 * 60 * 1000
  },
  parameters: {
    docs: {
      description: {
        story: '\`GAP_DIVIDER_MS\` defaults to four hours, but \`withDividers\` takes a \`gapMs\` override, so sub-hour gaps reach this component in real feeds.'
      }
    }
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <RichFeed />,
  parameters: {
    docs: {
      description: {
        story: 'A day heading anchors left; a gap sits centred between two rules, because it names a distance rather than a place. The runs are collapsed — click one to open it. The alignment contract is visible here too: every divider label, row icon and group pill shares one 50px column.'
      }
    }
  }
}`,...l.parameters?.docs?.source}}};const P=["Yesterday","Today","EarlierDate","PreviousYear","FullBleed","Gap","ShortGap","InAFeed"];export{n as EarlierDate,i as FullBleed,d as Gap,l as InAFeed,o as PreviousYear,c as ShortGap,s as Today,t as Yesterday,P as __namedExportsOrder,F as default};

import{j as e}from"./jsx-runtime-u17CrQMm.js";import{T as t,a as h}from"./TicketRowHeader-B6S2OJ7i.js";import{c as m}from"./colors-BYtuwbch.js";import"./iframe-4oHV7IUr.js";import"./preload-helper-m45wn4Tb.js";import"./cn-2dOUpm6k.js";import"./isOpeningClick-t4E33b91.js";import"./StatusIcon-v8BMgwcr.js";import"./TicketId-DRj3mvpO.js";import"./Icon-CDNctC1x.js";import"./ProgressBar-CT3sOJJ3.js";import"./PriorityLabel-DpcRLgDx.js";import"./Avatar-BQvw8tey.js";const b="_page_1wlnt_1",w="_card_1wlnt_6",g={page:b,card:w},p={name:"Jordan D.",initial:"JD",tint:m.avatarTone.profile.steel,isYou:!0},u={name:"Sam K.",initial:"SK",tint:m.avatarTone.profile.sage},d={name:"Alex M.",initial:"AM"},j={title:"Components/TicketRow",component:t,tags:["autodocs"],parameters:{layout:"fullscreen"},decorators:[k=>e.jsxs("div",{className:g.page,children:[e.jsx(h,{}),e.jsx("ul",{className:g.card,children:e.jsx(k,{})})]})],args:{ticketId:"ENG-1042",title:"Implement dynamic edge-cache invalidation",status:"in-progress",statusLabel:"In progress",priority:"high",engineer:p,reporter:d,prCount:1,active:!1,onOpen:()=>{}},argTypes:{priority:{control:"select",options:["critical","high","medium","low"]},status:{control:"select",options:["backlog","todo","in-progress","in-review","ready-for-qa","in-qa","blocked","done"]},active:{control:"boolean"},prCount:{control:"number"}}},r={},a={args:{active:!0}},n={args:{ticketId:"ENG-1018",title:"Rotate the staging database credentials",status:"done",statusLabel:"Done",priority:"medium",engineer:u,prCount:0}},s={args:{ticketId:"ENG-1072",title:"Migrate session store to the new cluster",status:"blocked",statusLabel:"Blocked",engineer:null,reporter:p,prCount:0}},i={args:{ticketId:"ENG-1033",title:"Retry failed webhook deliveries with backoff",status:"in-qa",statusLabel:"In QA",engineer:u,prCount:0,qa:{passed:3,total:5,failed:1}}},o={args:{ticketId:"ENG-1070",title:"Payment webhook signature check fails for EU merchants",status:"blocked",statusLabel:"Blocked",priority:"critical",reporter:{name:"Priya K.",initial:"PK"},prCount:0}},c={args:{ticketId:"PLATFORM-100245",title:"Investigate intermittent 502 responses from the gateway when large uploads cross regions during the nightly sync window",engineer:{name:"Maximiliana Fernández-Oyarzábal",initial:"MF",tint:m.avatarTone.profile.plum},reporter:{name:"Bartholomew Okonkwo-Lindqvist",initial:"BO"},prCount:12}},l={render:()=>e.jsxs(e.Fragment,{children:[e.jsx(t,{active:!0,ticketId:"ENG-1061",title:"Add rate limits to the public search endpoint",status:"in-review",statusLabel:"In review",priority:"medium",engineer:u,reporter:d,prCount:2,onOpen:()=>{}}),e.jsx(t,{active:!0,ticketId:"ENG-1064",title:"Tidy up unused feature flags",status:"todo",statusLabel:"Todo",priority:"low",engineer:null,reporter:p,onOpen:()=>{}}),e.jsx(t,{active:!0,ticketId:"ENG-1033",title:"Retry failed webhook deliveries with backoff",status:"in-qa",statusLabel:"In QA",priority:"high",engineer:u,reporter:d,qa:{passed:3,total:5,failed:1},onOpen:()=>{}}),e.jsx(t,{active:!0,ticketId:"ENG-1018",title:"Rotate the staging database credentials",status:"done",statusLabel:"Done",priority:"low",engineer:p,reporter:d,onOpen:()=>{}})]})};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:"{}",...r.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    active: true
  }
}`,...a.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1018',
    title: 'Rotate the staging database credentials',
    status: 'done',
    statusLabel: 'Done',
    priority: 'medium',
    engineer: sam,
    prCount: 0
  }
}`,...n.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1072',
    title: 'Migrate session store to the new cluster',
    status: 'blocked',
    statusLabel: 'Blocked',
    engineer: null,
    reporter: jordan,
    prCount: 0
  }
}`,...s.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1033',
    title: 'Retry failed webhook deliveries with backoff',
    status: 'in-qa',
    statusLabel: 'In QA',
    engineer: sam,
    prCount: 0,
    qa: {
      passed: 3,
      total: 5,
      failed: 1
    }
  }
}`,...i.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1070',
    title: 'Payment webhook signature check fails for EU merchants',
    status: 'blocked',
    statusLabel: 'Blocked',
    priority: 'critical',
    reporter: {
      name: 'Priya K.',
      initial: 'PK'
    },
    prCount: 0
  }
}`,...o.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'PLATFORM-100245',
    title: 'Investigate intermittent 502 responses from the gateway when large uploads cross regions during the nightly sync window',
    engineer: {
      name: 'Maximiliana Fernández-Oyarzábal',
      initial: 'MF',
      tint: colors.avatarTone.profile.plum
    },
    reporter: {
      name: 'Bartholomew Okonkwo-Lindqvist',
      initial: 'BO'
    },
    prCount: 12
  }
}`,...c.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <>
      <TicketRow active ticketId="ENG-1061" title="Add rate limits to the public search endpoint" status="in-review" statusLabel="In review" priority="medium" engineer={sam} reporter={alex} prCount={2} onOpen={() => {}} />
      <TicketRow active ticketId="ENG-1064" title="Tidy up unused feature flags" status="todo" statusLabel="Todo" priority="low" engineer={null} reporter={jordan} onOpen={() => {}} />
      <TicketRow active ticketId="ENG-1033" title="Retry failed webhook deliveries with backoff" status="in-qa" statusLabel="In QA" priority="high" engineer={sam} reporter={alex} qa={{
      passed: 3,
      total: 5,
      failed: 1
    }} onOpen={() => {}} />
      <TicketRow active ticketId="ENG-1018" title="Rotate the staging database credentials" status="done" statusLabel="Done" priority="low" engineer={jordan} reporter={alex} onOpen={() => {}} />
    </>
}`,...l.parameters?.docs?.source}}};const A=["Default","Active","Done","Unassigned","InQa","CriticalPriority","LongContent","ActiveStates"];export{a as Active,l as ActiveStates,o as CriticalPriority,r as Default,n as Done,i as InQa,c as LongContent,s as Unassigned,A as __namedExportsOrder,j as default};

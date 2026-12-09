import{j as c}from"./jsx-runtime-u17CrQMm.js";import{T as y}from"./TicketCard-Qs_8Cu4Q.js";import{c as p}from"./colors-BYtuwbch.js";import{c as f}from"./cn-2dOUpm6k.js";import"./iframe-4oHV7IUr.js";import"./preload-helper-m45wn4Tb.js";import"./isOpeningClick-t4E33b91.js";import"./TicketId-DRj3mvpO.js";import"./ProgressBar-CT3sOJJ3.js";import"./Icon-CDNctC1x.js";import"./PriorityLabel-DpcRLgDx.js";import"./Avatar-BQvw8tey.js";const h="_page_uv26d_1",I="_list_uv26d_6",w="_narrow_uv26d_13",l={page:h,list:I,narrow:w},v={name:"Jordan D.",initial:"JD",tint:p.avatarTone.profile.steel,isYou:!0},m={name:"Sam K.",initial:"SK",tint:p.avatarTone.profile.sage},d={name:"Jordan L.",initial:"JL",tint:p.avatarTone.profile.plum},T={title:"Components/TicketCard",component:y,tags:["autodocs"],parameters:{layout:"fullscreen"},args:{ticketId:"ENG-1042",title:"Implement dynamic edge-caching for API responses",status:"in-progress",priority:"high",engineer:v,prCount:1,active:!1,onOpen:()=>{}},argTypes:{priority:{control:"select",options:["critical","high","medium","low"]},status:{control:"select",options:["backlog","todo","in-progress","in-review","ready-for-qa","in-qa","blocked","done"]},active:{control:"boolean"},prCount:{control:"number"}},decorators:[(u,{parameters:g})=>c.jsx("div",{className:l.page,children:c.jsx("ul",{className:f(l.list,g.narrow&&l.narrow),children:c.jsx(u,{})})})]},e={},r={args:{active:!0}},t={args:{ticketId:"ENG-1018",title:"Rotate the staging database credentials",status:"done",priority:"low",engineer:m,prCount:0}},a={args:{ticketId:"ENG-1072",title:"Migrate session store to the new cluster",status:"todo",priority:"medium",engineer:null,prCount:0}},s={args:{ticketId:"ENG-1033",title:"Retry failed webhook deliveries with backoff",status:"in-qa",priority:"medium",engineer:m,prCount:0,qa:{passed:3,total:5,failed:1}}},o={args:{ticketId:"ENG-1051",title:"OAuth 2.1 migration for public API clients",status:"in-progress",priority:"critical",engineer:d,prCount:2}},n={args:{title:"Implement dynamic edge-caching for API responses across every regional gateway, including the legacy EU cluster that still serves batch exports"}},i={parameters:{narrow:!0},args:{ticketId:"ENG-1051",title:"OAuth 2.1 migration for public API clients",status:"in-progress",priority:"critical",engineer:d,prCount:2}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:"{}",...e.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    active: true
  }
}`,...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1018',
    title: 'Rotate the staging database credentials',
    status: 'done',
    priority: 'low',
    engineer: sam,
    prCount: 0
  }
}`,...t.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1072',
    title: 'Migrate session store to the new cluster',
    status: 'todo',
    priority: 'medium',
    engineer: null,
    prCount: 0
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1033',
    title: 'Retry failed webhook deliveries with backoff',
    status: 'in-qa',
    priority: 'medium',
    engineer: sam,
    prCount: 0,
    qa: {
      passed: 3,
      total: 5,
      failed: 1
    }
  }
}`,...s.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    ticketId: 'ENG-1051',
    title: 'OAuth 2.1 migration for public API clients',
    status: 'in-progress',
    priority: 'critical',
    engineer: jordanL,
    prCount: 2
  }
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Implement dynamic edge-caching for API responses across every regional gateway, including the legacy EU cluster that still serves batch exports'
  }
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  parameters: {
    narrow: true
  },
  args: {
    ticketId: 'ENG-1051',
    title: 'OAuth 2.1 migration for public API clients',
    status: 'in-progress',
    priority: 'critical',
    engineer: jordanL,
    prCount: 2
  }
}`,...i.parameters?.docs?.source}}};const L=["Default","Active","Done","Unassigned","InQa","CriticalPriority","LongTitle","Narrow"];export{r as Active,o as CriticalPriority,e as Default,t as Done,s as InQa,n as LongTitle,i as Narrow,a as Unassigned,L as __namedExportsOrder,T as default};

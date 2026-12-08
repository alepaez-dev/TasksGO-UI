import{j as r}from"./jsx-runtime-u17CrQMm.js";import{P as s}from"./ProgressBar-D1g206jN.js";import"./iframe-BOS65ZyL.js";import"./preload-helper-CsV83gG_.js";import"./cn-2dOUpm6k.js";const g={title:"Components/ProgressBar",component:s,tags:["autodocs"],argTypes:{value:{control:"number"},max:{control:"number"},size:{control:"select",options:["sm","md"]},tone:{control:"select",options:["neutral","success","warning","critical"]}},args:{value:3,max:5,"aria-label":"3 of 5 scenarios passing"}},a={},o={render:e=>r.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"var(--ds-space-scale-sm)"},children:[r.jsx(s,{...e,tone:"neutral","aria-label":"Neutral progress"}),r.jsx(s,{...e,tone:"success","aria-label":"Success progress"}),r.jsx(s,{...e,tone:"warning","aria-label":"Warning progress"}),r.jsx(s,{...e,tone:"critical","aria-label":"Critical progress"})]})},l={render:e=>r.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:"var(--ds-space-scale-sm)"},children:[r.jsx(s,{...e,size:"sm","aria-label":"Small progress"}),r.jsx(s,{...e,size:"md","aria-label":"Medium progress"})]})},i={args:{value:0,max:0,"aria-label":"No scenarios yet"}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:"{}",...a.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  render: args => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--ds-space-scale-sm)'
  }}>
      <ProgressBar {...args} tone="neutral" aria-label="Neutral progress" />
      <ProgressBar {...args} tone="success" aria-label="Success progress" />
      <ProgressBar {...args} tone="warning" aria-label="Warning progress" />
      <ProgressBar {...args} tone="critical" aria-label="Critical progress" />
    </div>
}`,...o.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: args => <div style={{
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--ds-space-scale-sm)'
  }}>
      <ProgressBar {...args} size="sm" aria-label="Small progress" />
      <ProgressBar {...args} size="md" aria-label="Medium progress" />
    </div>
}`,...l.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  args: {
    value: 0,
    max: 0,
    'aria-label': 'No scenarios yet'
  }
}`,...i.parameters?.docs?.source}}};const d=["Default","Tones","Sizes","Empty"];export{a as Default,i as Empty,l as Sizes,o as Tones,d as __namedExportsOrder,g as default};

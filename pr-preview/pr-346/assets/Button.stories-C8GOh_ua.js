import{j as e}from"./jsx-runtime-u17CrQMm.js";import{w as d}from"./decorators-D9haopfn.js";import{d as t,m as l}from"./iframe-4oHV7IUr.js";import{B as r}from"./Button-B6DqHFrb.js";import"./preload-helper-m45wn4Tb.js";import"./cn-2dOUpm6k.js";const y={title:"Components/Button",component:r,tags:["autodocs"],argTypes:{variant:{control:"select",options:["primary","secondary","ghost","quiet","ai"]},size:{control:"select",options:["sm","md"]},disabled:{control:"boolean"},children:{control:"text"}},args:{children:"Button"}},o={parameters:{viewport:{options:t}}},a={parameters:{viewport:{options:t}},args:{variant:"secondary"}},s={decorators:[d("mobile")],parameters:{viewport:{options:l}},args:{size:"md"}},n={decorators:[d("mobile")],parameters:{viewport:{options:l}},render:()=>e.jsxs("div",{style:{display:"flex",gap:"var(--ds-space-button-group-gap)",alignItems:"center"},children:[e.jsx(r,{size:"md",variant:"primary",children:"Primary"}),e.jsx(r,{size:"md",variant:"secondary",children:"Secondary"}),e.jsx(r,{size:"md",variant:"ghost",children:"Ghost"}),e.jsx(r,{size:"md",variant:"quiet",children:"Quiet"}),e.jsx(r,{size:"md",variant:"ai",children:"AI"})]})},i={parameters:{viewport:{options:t}},args:{variant:"ghost"}},p={parameters:{viewport:{options:t}},args:{variant:"quiet"}},c={parameters:{viewport:{options:t}},args:{variant:"ai",children:"Generate with AI"}},m={parameters:{viewport:{options:t}},args:{disabled:!0}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      options: desktopViewports
    }
  }
}`,...o.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      options: desktopViewports
    }
  },
  args: {
    variant: 'secondary'
  }
}`,...a.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  decorators: [withDefaultViewport('mobile')],
  parameters: {
    viewport: {
      options: mobileViewportOptions
    }
  },
  args: {
    size: 'md'
  }
}`,...s.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  decorators: [withDefaultViewport('mobile')],
  parameters: {
    viewport: {
      options: mobileViewportOptions
    }
  },
  render: () => <div style={{
    display: 'flex',
    gap: 'var(--ds-space-button-group-gap)',
    alignItems: 'center'
  }}>
      <Button size="md" variant="primary">
        Primary
      </Button>
      <Button size="md" variant="secondary">
        Secondary
      </Button>
      <Button size="md" variant="ghost">
        Ghost
      </Button>
      <Button size="md" variant="quiet">
        Quiet
      </Button>
      <Button size="md" variant="ai">
        AI
      </Button>
    </div>
}`,...n.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      options: desktopViewports
    }
  },
  args: {
    variant: 'ghost'
  }
}`,...i.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      options: desktopViewports
    }
  },
  args: {
    variant: 'quiet'
  }
}`,...p.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      options: desktopViewports
    }
  },
  args: {
    variant: 'ai',
    children: 'Generate with AI'
  }
}`,...c.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      options: desktopViewports
    }
  },
  args: {
    disabled: true
  }
}`,...m.parameters?.docs?.source}}};const V=["Default","Secondary","Mobile","MobileAllVariants","Ghost","Quiet","AI","Disabled"];export{c as AI,o as Default,m as Disabled,i as Ghost,s as Mobile,n as MobileAllVariants,p as Quiet,a as Secondary,V as __namedExportsOrder,y as default};

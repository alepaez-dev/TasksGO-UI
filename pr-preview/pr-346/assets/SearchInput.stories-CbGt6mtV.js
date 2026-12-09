import{j as a}from"./jsx-runtime-u17CrQMm.js";import{S as s}from"./SearchInput-DICPZqzw.js";import"./iframe-4oHV7IUr.js";import"./preload-helper-m45wn4Tb.js";import"./cn-2dOUpm6k.js";import"./useMergedRef-DEF08Bne.js";import"./Icon-CDNctC1x.js";const u={title:"Components/SearchInput",component:s,tags:["autodocs"],argTypes:{placeholder:{control:"text"},shortcutHint:{control:"text"},size:{control:"select",options:["sm","md"]},disabled:{control:"boolean"}},args:{"aria-label":"Search"},decorators:[t=>a.jsx("div",{style:{maxWidth:"320px"},children:a.jsx(t,{})})]},r={args:{placeholder:"Search or command...",shortcutHint:"⌘K"}},e={args:{placeholder:"Filter tasks...",size:"sm"}},o={args:{disabled:!0,placeholder:"Search or command...",shortcutHint:"⌘K"},parameters:{a11y:{config:{rules:[{id:"color-contrast",enabled:!1}]}}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Search or command...',
    shortcutHint: '⌘K'
  }
}`,...r.parameters?.docs?.source}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:`{
  args: {
    placeholder: 'Filter tasks...',
    size: 'sm'
  }
}`,...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    placeholder: 'Search or command...',
    shortcutHint: '⌘K'
  },
  // Disabled components are exempt from WCAG 2.1 SC 1.4.3 contrast requirements:
  // e.g "User Interface Components that are not available for user interaction"
  // https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html
  // disabling storybook a11y color contrast rule for this story to avoid false positive accessibility violation
  parameters: {
    a11y: {
      config: {
        rules: [{
          id: 'color-contrast',
          enabled: false
        }]
      }
    }
  }
}`,...o.parameters?.docs?.source}}};const h=["Default","Small","Disabled"];export{r as Default,o as Disabled,e as Small,h as __namedExportsOrder,u as default};

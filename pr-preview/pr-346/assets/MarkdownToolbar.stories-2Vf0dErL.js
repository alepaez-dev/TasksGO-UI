import{M as n}from"./applyMarkdownAction-Cs69u8UV.js";import{S as a}from"./Scratchpad-NoNsJvV6.js";import"./jsx-runtime-u17CrQMm.js";import"./iframe-4oHV7IUr.js";import"./preload-helper-m45wn4Tb.js";import"./rovingIndex-BLt4otwy.js";import"./cn-2dOUpm6k.js";import"./Icon-CDNctC1x.js";import"./IconButton-DtTFcqC0.js";import"./useDragReorder-BSfkGbns.js";import"./linkRenderRule-C9w7laa5.js";import"./sanitizeHref-Bnrf33AA.js";import"./BottomSheet-Dv9PjCaX.js";import"./useFocusTrap-B99rYRRk.js";import"./index-Dz4h6zTO.js";import"./index-MEmKpxnh.js";import"./useOverlayLifecycle-D5qqnNf1.js";import"./useMergedRef-DEF08Bne.js";import"./Popover-yAa3Fqwq.js";import"./TicketId-DRj3mvpO.js";import"./Badge-CUaRJfdk.js";const x={title:"Components/MarkdownToolbar",component:n,tags:["autodocs"],argTypes:{size:{control:"inline-radio",options:["sm","md"]},disabled:{control:"boolean"},onAction:{control:!1}},args:{onAction:()=>{},size:"sm",disabled:!1},parameters:{docs:{description:{component:'A stateless formatting toolbar for the markdown editor. Renders a `role="toolbar"` row of icon buttons (heading, bold, italic, list, quote, code, link, image, checklist item) and emits `onAction(action)` — it never mutates text itself; the owning editor hook applies the transform to the textarea selection.'}}}},e={},o={args:{size:"md"}},t={args:{disabled:!0}},r={args:{groups:a,hint:"Markdown supported"},parameters:{docs:{description:{story:"The grouping the Scratchpad uses: text formatting, then block and insert actions, then the token pills, with a divider between each group and a trailing hint. On narrow screens the pill labels and the hint collapse to leave the icons, and the dividers drop once the row can no longer keep everything on one line."}}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:"{}",...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    size: 'md'
  }
}`,...o.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...t.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    groups: SCRATCHPAD_TOOLBAR_GROUPS,
    hint: 'Markdown supported'
  },
  parameters: {
    docs: {
      description: {
        story: 'The grouping the Scratchpad uses: text formatting, then block and insert actions, then the token pills, with a divider between each group and a trailing hint. On narrow screens the pill labels and the hint collapse to leave the icons, and the dividers drop once the row can no longer keep everything on one line.'
      }
    }
  }
}`,...r.parameters?.docs?.source}}};const D=["Default","Medium","Disabled","Grouped"];export{e as Default,t as Disabled,r as Grouped,o as Medium,D as __namedExportsOrder,x as default};

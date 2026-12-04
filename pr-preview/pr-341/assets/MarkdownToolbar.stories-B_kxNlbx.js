import{M as n}from"./applyMarkdownAction-B0u9WQ2W.js";import{S as a}from"./Scratchpad-C4f-IcYj.js";import"./jsx-runtime-u17CrQMm.js";import"./iframe-Cro6MuSO.js";import"./preload-helper-CjZ2Su_1.js";import"./rovingIndex-BLt4otwy.js";import"./cn-2dOUpm6k.js";import"./Icon-D4kTrYjQ.js";import"./IconButton-DWHtqz0H.js";import"./useDragReorder-DHS1PTY_.js";import"./linkRenderRule-DCEFbrdV.js";import"./sanitizeHref-Bnrf33AA.js";import"./BottomSheet-C0mj3Z2g.js";import"./useFocusTrap-DzqGL5tn.js";import"./index-B7uXpy4E.js";import"./index-BPyXLIBw.js";import"./useOverlayLifecycle-CPLDItrm.js";import"./useMergedRef-CklHi1Ef.js";import"./Popover-KaWhIS-n.js";import"./TicketId-BQA42YNw.js";import"./Badge-Cte5agyu.js";const x={title:"Components/MarkdownToolbar",component:n,tags:["autodocs"],argTypes:{size:{control:"inline-radio",options:["sm","md"]},disabled:{control:"boolean"},onAction:{control:!1}},args:{onAction:()=>{},size:"sm",disabled:!1},parameters:{docs:{description:{component:'A stateless formatting toolbar for the markdown editor. Renders a `role="toolbar"` row of icon buttons (heading, bold, italic, list, quote, code, link, image, checklist item) and emits `onAction(action)` — it never mutates text itself; the owning editor hook applies the transform to the textarea selection.'}}}},e={},o={args:{size:"md"}},t={args:{disabled:!0}},r={args:{groups:a,hint:"Markdown supported"},parameters:{docs:{description:{story:"The grouping the Scratchpad uses: text formatting, then block and insert actions, then the token pills, with a divider between each group and a trailing hint. On narrow screens the pill labels and the hint collapse to leave the icons, and the dividers drop once the row can no longer keep everything on one line."}}}};e.parameters={...e.parameters,docs:{...e.parameters?.docs,source:{originalSource:"{}",...e.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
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

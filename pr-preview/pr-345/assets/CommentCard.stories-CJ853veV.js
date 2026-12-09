import{j as g}from"./jsx-runtime-u17CrQMm.js";import{C as u}from"./CommentCard-BUWJtdJJ.js";import{J as m,A as p,M as y}from"./testFixtures-Ce977Qq0.js";import"./iframe-jB6HINc0.js";import"./preload-helper-u-PNJ61x.js";import"./cn-2dOUpm6k.js";import"./Avatar-DT5IyXLl.js";import"./HighlightedText-CJ2W8WMD.js";import"./Icon-C0sGfABl.js";import"./Markdown-BFvWeXhn.js";import"./linkRenderRule-CeGcgI61.js";import"./sanitizeHref-Bnrf33AA.js";import"./Card-B7SrVpeu.js";import"./FileChip-Bx06j8-O.js";import"./resolvePreview-DWjeOZcP.js";import"./RefLabel-vsv5XDxG.js";import"./ReactionBar-DFHUiYZj.js";import"./Popover-DFfNNgRf.js";import"./index-Bxh-pNe4.js";import"./index-Cmkwr6mn.js";const n=[{emoji:"👍",count:2,reactedByViewer:!0,actors:[{id:"ap",name:"Ale P."},{id:"sk",name:"Sam K."}]}],l=[{id:"r1",actor:m,timestamp:"1h ago",body:"Good point — let's go with fan-out. I'll update the specs to reflect an SNS topic that fans out to SQS queues for the cache-invalidation workers.",accepted:!1}],B={title:"Components/CommentCard",component:u,tags:["autodocs"],parameters:{docs:{description:{component:'A comment or ask in the activity feed. Renders an `<li>` — wrap cards in a `<ul>`, which owns the spacing between them. The body is markdown, so `query` marks matching terms and handles listed in `mentions` render as mentions. `kind="ask"` tints the bubble and switches the labels; passing `answeredBy` marks it answered and replaces the resolve button. Pass `onPin` to offer the pin button; `pinned` draws the ring instead and is mutually exclusive with it.'}}},argTypes:{kind:{control:"inline-radio",options:["comment","ask"]},avatarSize:{control:"inline-radio",options:["md","lg"],description:"Gutter avatar size. `lg` on desktop; `md` matches the 28px marker the mobile timeline rows use."},mentions:{control:"object"},query:{control:"text"},pinned:{control:"boolean"}},args:{kind:"comment",actor:m,timestamp:"4h ago",body:`I've started looking into the edge-caching strategy. The main challenge will be invalidating the cache effectively when the underlying data changes — I'm thinking a combination of time-based expiry and explicit invalidation triggers.

Does anyone recall if we have existing patterns for SNS topic subscriptions in the gateway service?`}},e=h=>g.jsx("ul",{style:{listStyle:"none",margin:0,padding:0,maxWidth:720},children:h()}),a={decorators:[e],args:{reactions:n,onReply:()=>{},onPickerOpenChange:()=>{},onMore:()=>{}}},r={decorators:[e],args:{avatarSize:"md",reactions:n,onReply:()=>{},onPickerOpenChange:()=>{}},parameters:{docs:{description:{story:"The size the mobile feed uses, so the author name lines up with the 28px markers on timeline rows."}}}},t={decorators:[e],args:{reactions:n,onReply:()=>{},onOpenAttachment:()=>{},attachments:[{id:"a1",name:"cache-hit-ratio-grafana.png",kind:"image"},{id:"a2",name:"gateway-topology.png",kind:"image"},{id:"a3",name:"SNS-invalidation-RFC.pdf",kind:"file"}]}},o={decorators:[e],args:{kind:"ask",actor:p,timestamp:"2h ago",body:"For the invalidation triggers, are we planning to use a fan-out pattern or direct subscription? Fan-out might be more resilient if we add more consumers later. @jordan",answeredBy:m,mentions:["jordan"],replies:l,onReply:()=>{},onMore:()=>{}}},s={decorators:[e],args:{kind:"ask",actor:p,timestamp:"2h ago",body:"For the invalidation triggers, are we planning to use a fan-out pattern or direct subscription? Fan-out might be more resilient if we add more consumers later. @jordan",answeredBy:m,mentions:["jordan"],replies:l,onReply:()=>{},onOpenThread:()=>{}},parameters:{docs:{description:{story:"Passing `onOpenThread` collapses the replies that `AnsweredAsk` lists inline into one summary row that opens the thread. The handler is the switch — there is no separate display prop."}}}},i={decorators:[e],args:{kind:"ask",actor:y,timestamp:"40m ago",body:"What TTL are we defaulting to for `/v1/assets`? QA needs a number to write the burst-threshold scenario against.",onReply:()=>{},onAnswer:()=>{}}},d={decorators:[e],args:{query:"cache",reactions:n,onReply:()=>{},onPin:()=>{}}},c={decorators:[e],args:{pinned:!0,reactions:n,onReply:()=>{}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    reactions,
    onReply: () => {},
    onPickerOpenChange: () => {},
    onMore: () => {}
  }
}`,...a.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    avatarSize: 'md',
    reactions,
    onReply: () => {},
    onPickerOpenChange: () => {}
  },
  parameters: {
    docs: {
      description: {
        story: 'The size the mobile feed uses, so the author name lines up with the 28px markers on timeline rows.'
      }
    }
  }
}`,...r.parameters?.docs?.source}}};t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    reactions,
    onReply: () => {},
    onOpenAttachment: () => {},
    attachments: [{
      id: 'a1',
      name: 'cache-hit-ratio-grafana.png',
      kind: 'image'
    }, {
      id: 'a2',
      name: 'gateway-topology.png',
      kind: 'image'
    }, {
      id: 'a3',
      name: 'SNS-invalidation-RFC.pdf',
      kind: 'file'
    }]
  }
}`,...t.parameters?.docs?.source}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    kind: 'ask',
    actor: ALEX,
    timestamp: '2h ago',
    body: 'For the invalidation triggers, are we planning to use a fan-out pattern or direct subscription? Fan-out might be more resilient if we add more consumers later. @jordan',
    answeredBy: JORDAN,
    mentions: ['jordan'],
    replies,
    onReply: () => {},
    onMore: () => {}
  }
}`,...o.parameters?.docs?.source}}};s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    kind: 'ask',
    actor: ALEX,
    timestamp: '2h ago',
    body: 'For the invalidation triggers, are we planning to use a fan-out pattern or direct subscription? Fan-out might be more resilient if we add more consumers later. @jordan',
    answeredBy: JORDAN,
    mentions: ['jordan'],
    replies,
    onReply: () => {},
    onOpenThread: () => {}
  },
  parameters: {
    docs: {
      description: {
        story: 'Passing \`onOpenThread\` collapses the replies that \`AnsweredAsk\` lists inline into one summary row that opens the thread. The handler is the switch — there is no separate display prop.'
      }
    }
  }
}`,...s.parameters?.docs?.source}}};i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    kind: 'ask',
    actor: MIKE,
    timestamp: '40m ago',
    body: 'What TTL are we defaulting to for \`/v1/assets\`? QA needs a number to write the burst-threshold scenario against.',
    onReply: () => {},
    onAnswer: () => {}
  }
}`,...i.parameters?.docs?.source}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    query: 'cache',
    reactions,
    onReply: () => {},
    onPin: () => {}
  }
}`,...d.parameters?.docs?.source}}};c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    pinned: true,
    reactions,
    onReply: () => {}
  }
}`,...c.parameters?.docs?.source}}};const D=["Default","CompactAvatar","WithAttachments","AnsweredAsk","ThreadPreview","OpenAsk","WithSearchMatch","Pinned"];export{o as AnsweredAsk,r as CompactAvatar,a as Default,i as OpenAsk,c as Pinned,s as ThreadPreview,t as WithAttachments,d as WithSearchMatch,D as __namedExportsOrder,B as default};

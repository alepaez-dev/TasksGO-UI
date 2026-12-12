import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as P}from"./iframe-DrC35TSZ.js";import{c as i}from"./cn-2dOUpm6k.js";import{A as q}from"./Avatar-CRoKRUCt.js";import{I as t}from"./Icon-Bya7yxgV.js";import{M as S}from"./Markdown-xR1lOEI-.js";import{F as V}from"./FileChip-Diz3vxw7.js";import{R as W}from"./ReactionBar-B7SOq8hW.js";import{J as _,A as H,M as L,r as J}from"./testFixtures-DxT3TIaU.js";import"./preload-helper-DomwQUfl.js";import"./linkRenderRule-CL_p5uZT.js";import"./sanitizeHref-Bnrf33AA.js";import"./HighlightedText-BuVoP3U3.js";import"./Card-ImvJj3lv.js";import"./resolvePreview-DWjeOZcP.js";import"./RefLabel-DEDTvYqG.js";const Q="_entry_1cnjk_1",K="_avatar_1cnjk_10",X="_main_1cnjk_14",G="_head_1cnjk_18",U="_author_1cnjk_25",Y="_time_1cnjk_31",Z="_chip_1cnjk_36",ee="_chipComment_1cnjk_50",ne="_chipAsk_1cnjk_55",ae="_chipAnswered_1cnjk_60",se="_actions_1cnjk_65",te="_action_1cnjk_65",re="_bubble_1cnjk_108",oe="_bubbleComment_1cnjk_118",ie="_bubbleAsk_1cnjk_123",ce="_bubbleAnswered_1cnjk_129",de="_attachments_1cnjk_134",le="_foot_1cnjk_145",me="_footBtn_1cnjk_156",pe="_solved_1cnjk_187",ue="_replies_1cnjk_192",he="_reply_1cnjk_203",be="_replyHead_1cnjk_209",ye="_replyAuthor_1cnjk_216",ge="_replyBody_1cnjk_222",_e="_pinned_1cnjk_229",fe="_srOnly_1cnjk_235",n={entry:Q,avatar:K,main:X,head:G,author:U,time:Y,chip:Z,chipComment:ee,chipAsk:ne,chipAnswered:ae,actions:se,action:te,bubble:re,bubbleComment:oe,bubbleAsk:ie,bubbleAnswered:ce,attachments:de,foot:le,footBtn:me,solved:pe,replies:ue,reply:he,replyHead:be,replyAuthor:ye,replyBody:ge,pinned:_e,srOnly:fe},ke=[],je={comment:n.chipComment,ask:n.chipAsk},we={comment:n.bubbleComment,ask:n.bubbleAsk},f=P.forwardRef(({kind:s,actor:c,body:M,timestamp:F,query:k="",mentions:j,attachments:w=ke,onOpenAttachment:v,replies:A=[],reactions:B=[],answeredBy:x,pinned:g=!1,onReply:N,onMarkAnswered:R,markAnsweredDisabled:O=!1,onToggleReaction:z,onAddReaction:I,onMore:C,onPin:T,className:$,...D},E)=>{const d=s==="ask"&&x!==void 0,o=`${s==="ask"?"ask":"comment"} by ${c.name}`;return e.jsxs("li",{ref:E,tabIndex:g?-1:void 0,className:i(n.entry,g&&n.pinned,$),...D,children:[g&&e.jsx("span",{className:n.srOnly,children:"Pinned"}),e.jsx(q,{size:"lg",variant:"profile",initial:c.initial,tint:c.tint,decorative:!0,className:n.avatar}),e.jsxs("div",{className:n.main,children:[e.jsxs("div",{className:n.head,children:[e.jsx("span",{className:n.author,children:c.name}),e.jsxs("span",{className:i(n.chip,je[s]),children:[e.jsx(t,{name:s==="ask"?"help":"comment_filled",size:"xs"}),s==="ask"?"Asked":"Comment"]}),d&&e.jsxs("span",{className:i(n.chip,n.chipAnswered),children:[e.jsx(t,{name:"check_circle",size:"xs"}),"Answered"]}),e.jsx("span",{className:n.time,children:F}),e.jsxs("span",{className:n.actions,children:[T&&e.jsx("button",{type:"button",className:n.action,onClick:T,"aria-label":`Pin ${o}`,children:e.jsx(t,{name:"push_pin_filled",size:"xs"})}),C&&e.jsx("button",{type:"button",className:n.action,"aria-label":`More actions for ${o}`,onClick:C,children:e.jsx(t,{name:"more_horiz",size:"xs"})})]})]}),e.jsx(S,{source:M,query:k,mentions:j,className:i(n.bubble,we[s],d&&n.bubbleAnswered)}),w.length>0&&e.jsx("div",{className:n.attachments,children:w.map(a=>e.jsx(V,{label:a.name,kind:a.kind,onOpen:v?()=>v(a.id):void 0},a.id))}),e.jsxs("div",{className:n.foot,children:[N&&e.jsxs("button",{type:"button",className:n.footBtn,onClick:N,"aria-label":`Reply to ${o}`,children:[e.jsx(t,{name:"reply",size:"xs"}),s==="ask"?"Reply to Ask":"Reply"]}),d&&e.jsxs("span",{className:i(n.footBtn,n.solved),children:[e.jsx(t,{name:"check_circle",size:"xs"}),"Answered by ",x.name]}),s==="ask"&&!d&&R&&e.jsxs("button",{type:"button",className:n.footBtn,disabled:O,onClick:R,"aria-label":`Mark as answered for ${o}`,children:[e.jsx(t,{name:"check",size:"xs"}),"Mark as answered"]}),e.jsx(W,{reactions:B,onToggleReaction:z,onAddReaction:I,addReactionLabel:`Add reaction to ${o}`})]}),A.length>0&&e.jsx("ul",{"aria-label":"Replies",className:n.replies,children:A.map(a=>e.jsxs("li",{className:n.reply,children:[e.jsx(q,{variant:"profile",initial:a.actor.initial,tint:a.actor.tint,decorative:!0}),e.jsxs("div",{children:[e.jsxs("div",{className:n.replyHead,children:[e.jsx("span",{className:n.replyAuthor,children:a.actor.name}),e.jsx("span",{className:n.time,children:a.timestamp})]}),e.jsx(S,{source:a.body,query:k,mentions:j,className:n.replyBody})]})]},a.id))})]})]})});f.displayName="CommentCard";f.__docgenInfo={description:"",methods:[],displayName:"CommentCard",props:{actor:{required:!0,tsType:{name:"ActivityActor"},description:""},body:{required:!0,tsType:{name:"string"},description:""},timestamp:{required:!0,tsType:{name:"ReactNode"},description:""},query:{required:!1,tsType:{name:"string"},description:"",defaultValue:{value:"''",computed:!1}},mentions:{required:!1,tsType:{name:"unknown"},description:""},attachments:{required:!1,tsType:{name:"unknown"},description:"",defaultValue:{value:"[]",computed:!1}},onOpenAttachment:{required:!1,tsType:{name:"signature",type:"function",raw:"(id: string) => void",signature:{arguments:[{type:{name:"string"},name:"id"}],return:{name:"void"}}},description:""},replies:{required:!1,tsType:{name:"unknown"},description:"",defaultValue:{value:"[]",computed:!1}},reactions:{required:!1,tsType:{name:"unknown"},description:"",defaultValue:{value:"[]",computed:!1}},onReply:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},onToggleReaction:{required:!1,tsType:{name:"signature",type:"function",raw:"(emoji: string) => void",signature:{arguments:[{type:{name:"string"},name:"emoji"}],return:{name:"void"}}},description:""},onAddReaction:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},onMore:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},pinned:{defaultValue:{value:"false",computed:!1},required:!1},markAnsweredDisabled:{defaultValue:{value:"false",computed:!1},required:!1}}};const y=[{emoji:"👍",count:2,reactedByViewer:!0}],ve=[{...J(_,60,{body:"Good point — let's go with fan-out. I'll update the specs to reflect an SNS topic that fans out to SQS queues for the cache-invalidation workers."}),timestamp:"1h ago"}],Ee={title:"Components/CommentCard",component:f,tags:["autodocs"],parameters:{docs:{description:{component:'A comment or ask in the activity feed. Renders an `<li>` — wrap cards in a `<ul>`, which owns the spacing between them. The body is markdown, so `query` marks matching terms and handles listed in `mentions` render as mentions. `kind="ask"` tints the bubble and switches the labels; passing `answeredBy` marks it answered and replaces the resolve button, and `markAnsweredDisabled` disables the resolve button. Pass `onPin` to offer the pin button; `pinned` draws the ring instead and is mutually exclusive with it.'}}},argTypes:{kind:{control:"inline-radio",options:["comment","ask"]},mentions:{control:"object"},query:{control:"text"},pinned:{control:"boolean"},markAnsweredDisabled:{control:"boolean"}},args:{kind:"comment",actor:_,timestamp:"4h ago",body:`I've started looking into the edge-caching strategy. The main challenge will be invalidating the cache effectively when the underlying data changes — I'm thinking a combination of time-based expiry and explicit invalidation triggers.

Does anyone recall if we have existing patterns for SNS topic subscriptions in the gateway service?`}},r=s=>e.jsx("ul",{style:{listStyle:"none",margin:0,padding:0,maxWidth:720},children:s()}),l={decorators:[r],args:{reactions:y,onReply:()=>{},onAddReaction:()=>{},onMore:()=>{}}},m={decorators:[r],args:{reactions:y,onReply:()=>{},onOpenAttachment:()=>{},attachments:[{id:"a1",name:"cache-hit-ratio-grafana.png",kind:"image"},{id:"a2",name:"gateway-topology.png",kind:"image"},{id:"a3",name:"SNS-invalidation-RFC.pdf",kind:"file"}]}},p={decorators:[r],args:{kind:"ask",actor:H,timestamp:"2h ago",body:"For the invalidation triggers, are we planning to use a fan-out pattern or direct subscription? Fan-out might be more resilient if we add more consumers later. @jordan",answeredBy:_,mentions:["jordan"],replies:ve,onReply:()=>{},onMore:()=>{}}},u={decorators:[r],args:{kind:"ask",actor:L,timestamp:"40m ago",body:"What TTL are we defaulting to for `/v1/assets`? QA needs a number to write the burst-threshold scenario against.",onReply:()=>{},onMarkAnswered:()=>{}}},h={decorators:[r],args:{query:"cache",reactions:y,onReply:()=>{},onPin:()=>{}}},b={decorators:[r],args:{pinned:!0,reactions:y,onReply:()=>{}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    reactions,
    onReply: () => {},
    onAddReaction: () => {},
    onMore: () => {}
  }
}`,...l.parameters?.docs?.source}}};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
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
}`,...m.parameters?.docs?.source}}};p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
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
}`,...p.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    kind: 'ask',
    actor: MIKE,
    timestamp: '40m ago',
    body: 'What TTL are we defaulting to for \`/v1/assets\`? QA needs a number to write the burst-threshold scenario against.',
    onReply: () => {},
    onMarkAnswered: () => {}
  }
}`,...u.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    query: 'cache',
    reactions,
    onReply: () => {},
    onPin: () => {}
  }
}`,...h.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  decorators: [inFeed],
  args: {
    pinned: true,
    reactions,
    onReply: () => {}
  }
}`,...b.parameters?.docs?.source}}};const Pe=["Default","WithAttachments","AnsweredAsk","OpenAsk","WithSearchMatch","Pinned"];export{p as AnsweredAsk,l as Default,u as OpenAsk,b as Pinned,m as WithAttachments,h as WithSearchMatch,Pe as __namedExportsOrder,Ee as default};

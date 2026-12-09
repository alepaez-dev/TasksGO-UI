import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as y}from"./iframe-4oHV7IUr.js";import{c as s}from"./cn-2dOUpm6k.js";import{i as T}from"./isOpeningClick-t4E33b91.js";import{S as R}from"./StatusIcon-v8BMgwcr.js";import{T as q}from"./TicketId-DRj3mvpO.js";import{I as P}from"./Icon-CDNctC1x.js";import{P as I}from"./ProgressBar-CT3sOJJ3.js";import{P as O}from"./PriorityLabel-DpcRLgDx.js";import{A as d}from"./Avatar-BQvw8tey.js";const Y="_item_19b88_1",E="_active_19b88_6",z="_grid_19b88_16",A="_row_19b88_31",L="_status_19b88_48",C="_main_19b88_55",F="_priority_19b88_60",H="_engineer_19b88_65",S="_reporter_19b88_70",Q="_title_19b88_75",U="_meta_19b88_100",V="_id_19b88_116",B="_extras_19b88_120",$="_metaItem_19b88_129",D="_metaText_19b88_138",G="_failed_19b88_144",J="_by_19b88_148",K="_person_19b88_155",M="_avatar_19b88_161",W="_name_19b88_165",X="_muted_19b88_177",Z="_you_19b88_182",ee="_done_19b88_193",ae="_headerRoot_19b88_204",ne="_captions_19b88_209",se="_srOnly_19b88_220",a={item:Y,active:E,grid:z,row:A,status:L,main:C,priority:F,engineer:H,reporter:S,title:Q,meta:U,id:V,extras:B,metaItem:$,metaText:D,failed:G,by:J,person:K,avatar:M,name:W,muted:X,you:Z,done:ee,headerRoot:ae,captions:ne,srOnly:se},b=y.forwardRef(({ticketId:l,title:o,status:t,statusLabel:g,priority:h,engineer:r,reporter:i,onOpen:c,active:u=!1,prCount:m=0,qa:n,className:j,...v},f)=>{const N=t==="done",p=m>0,k=p||n!==void 0;function w(_){T(_.currentTarget,_.target,window.getSelection())&&c()}return e.jsx("li",{ref:f,className:s(a.item,u&&a.active,N&&a.done,j),...v,children:e.jsxs("div",{role:"presentation",className:s(a.grid,a.row),onClick:w,children:[e.jsx("span",{className:a.status,children:e.jsx(R,{status:t,label:g})}),e.jsxs("div",{className:a.main,children:[e.jsx("button",{type:"button",className:a.title,"aria-current":u?"true":void 0,onClick:c,children:o}),e.jsxs("div",{className:a.meta,children:[e.jsx(q,{className:a.id,children:l}),e.jsxs("span",{className:a.by,children:["by ",i.name]}),k&&e.jsxs("span",{className:a.extras,children:[p&&e.jsxs("span",{className:a.metaItem,children:[e.jsx(P,{name:"call_merge",size:"xs"}),e.jsx("span",{className:a.metaText,children:m===1?"1 PR":`${m} PRs`})]}),n&&e.jsxs("span",{className:a.metaItem,children:[e.jsx(I,{value:n.passed,max:n.total,tone:"warning","aria-label":"QA progress","aria-hidden":"true"}),e.jsxs("span",{className:a.metaText,children:[e.jsxs("span",{children:["QA ",n.passed,"/",n.total]}),n.failed>0&&e.jsxs(e.Fragment,{children:[" ",e.jsxs("span",{className:a.failed,children:["· ",n.failed," failed"]})]})]})]})]})]})]}),e.jsxs("span",{className:a.priority,children:[e.jsx("span",{className:a.srOnly,children:"Priority: "}),e.jsx(O,{priority:h,appearance:"icon-text"})]}),e.jsx("span",{className:s(a.person,a.engineer),children:r?e.jsxs(e.Fragment,{children:[e.jsx(d,{variant:"profile",size:"sm",initial:r.initial,tint:r.tint,"aria-label":r.name,"aria-hidden":"true",className:a.avatar}),e.jsx("span",{className:a.srOnly,children:"Engineer: "}),e.jsx("span",{className:a.name,children:r.name}),r.isYou&&e.jsx("span",{className:a.you,children:"You"})]}):e.jsxs(e.Fragment,{children:[e.jsx(d,{variant:"empty",size:"sm","aria-label":"Unassigned","aria-hidden":"true",className:a.avatar}),e.jsx("span",{className:a.srOnly,children:"Engineer: "}),e.jsx("span",{className:s(a.name,a.muted),children:"Unassigned"})]})}),e.jsxs("span",{className:s(a.person,a.reporter),children:[e.jsx(d,{variant:"profile",size:"sm",initial:i.initial,"aria-label":i.name,"aria-hidden":"true",className:a.avatar}),e.jsx("span",{className:a.srOnly,children:"Reporter: "}),e.jsx("span",{className:s(a.name,a.muted),children:i.name}),i.isYou&&e.jsx("span",{className:a.you,children:"You"})]})]})})});b.displayName="TicketRow";b.__docgenInfo={description:"",methods:[],displayName:"TicketRow",props:{ticketId:{required:!0,tsType:{name:"string"},description:""},title:{required:!0,tsType:{name:"string"},description:""},status:{required:!0,tsType:{name:"union",raw:`| 'backlog'
| 'todo'
| 'in-progress'
| 'in-review'
| 'ready-for-qa'
| 'in-qa'
| 'blocked'
| 'done'`,elements:[{name:"literal",value:"'backlog'"},{name:"literal",value:"'todo'"},{name:"literal",value:"'in-progress'"},{name:"literal",value:"'in-review'"},{name:"literal",value:"'ready-for-qa'"},{name:"literal",value:"'in-qa'"},{name:"literal",value:"'blocked'"},{name:"literal",value:"'done'"}]},description:""},statusLabel:{required:!0,tsType:{name:"string"},description:""},priority:{required:!0,tsType:{name:"PriorityLabelProps['priority']",raw:"PriorityLabelProps['priority']"},description:""},engineer:{required:!0,tsType:{name:"union",raw:"TicketPerson | null",elements:[{name:"Readonly",elements:[{name:"signature",type:"object",raw:`{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}`,signature:{properties:[{key:"name",value:{name:"string",required:!0}},{key:"initial",value:{name:"string",required:!0}},{key:"tint",value:{name:"string",required:!1}},{key:"isYou",value:{name:"boolean",required:!1}}]}}],raw:`Readonly<{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}>`},{name:"null"}]},description:""},reporter:{required:!0,tsType:{name:"Omit",elements:[{name:"Readonly",elements:[{name:"signature",type:"object",raw:`{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}`,signature:{properties:[{key:"name",value:{name:"string",required:!0}},{key:"initial",value:{name:"string",required:!0}},{key:"tint",value:{name:"string",required:!1}},{key:"isYou",value:{name:"boolean",required:!1}}]}}],raw:`Readonly<{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}>`},{name:"literal",value:"'tint'"}],raw:"Omit<TicketPerson, 'tint'>"},description:""},onOpen:{required:!0,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},active:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},prCount:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},qa:{required:!1,tsType:{name:"Readonly",elements:[{name:"signature",type:"object",raw:`{
  passed: number;
  total: number;
  failed: number;
}`,signature:{properties:[{key:"passed",value:{name:"number",required:!0}},{key:"total",value:{name:"number",required:!0}},{key:"failed",value:{name:"number",required:!0}}]}}],raw:`Readonly<{
  passed: number;
  total: number;
  failed: number;
}>`},description:""}},composes:["Omit"]};const x=y.forwardRef(({className:l,...o},t)=>e.jsx("div",{ref:t,className:s(a.headerRoot,l),...o,children:e.jsxs("div",{className:s(a.grid,a.captions),"aria-hidden":"true",children:[e.jsx("span",{className:a.main,children:"Ticket"}),e.jsx("span",{className:a.priority,children:"Priority"}),e.jsx("span",{className:a.engineer,children:"Engineer"}),e.jsx("span",{className:a.reporter,children:"Reporter"})]})}));x.displayName="TicketRowHeader";x.__docgenInfo={description:"",methods:[],displayName:"TicketRowHeader"};export{b as T,x as a};

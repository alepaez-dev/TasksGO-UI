import{j as e}from"./jsx-runtime-u17CrQMm.js";import{r as j}from"./iframe-4oHV7IUr.js";import{c as h}from"./cn-2dOUpm6k.js";import{i as b}from"./isOpeningClick-t4E33b91.js";import{T}from"./TicketId-DRj3mvpO.js";import{P as k}from"./ProgressBar-CT3sOJJ3.js";import{I as N}from"./Icon-CDNctC1x.js";import{P as q}from"./PriorityLabel-DpcRLgDx.js";import{A as d}from"./Avatar-BQvw8tey.js";const w="_item_4y64n_1",P="_card_4y64n_5",O="_active_4y64n_26",C="_title_4y64n_31",R="_titleText_4y64n_53",I="_done_4y64n_61",A="_meta_4y64n_65",E="_start_4y64n_78",z="_end_4y64n_79",F="_id_4y64n_90",L="_fact_4y64n_95",Y="_failed_4y64n_102",Q="_priority_4y64n_106",U="_avatar_4y64n_111",V="_srOnly_4y64n_115",a={item:w,card:P,active:O,title:C,titleText:R,done:I,meta:A,start:E,end:z,id:F,fact:L,failed:Y,priority:Q,avatar:U,srOnly:V},c=j.forwardRef(({ticketId:m,title:u,status:p,priority:t,engineer:r,onOpen:s,active:i=!1,prCount:l=0,qa:n,className:y,..._},f)=>{const x=p==="done",v=t==="critical"||t==="high";function g(o){b(o.currentTarget,o.target,window.getSelection())&&s()}return e.jsx("li",{ref:f,className:h(a.item,i&&a.active,x&&a.done,y),..._,children:e.jsxs("div",{role:"presentation",className:a.card,onClick:g,children:[e.jsx("button",{type:"button",className:a.title,"aria-current":i?"true":void 0,onClick:s,children:e.jsx("span",{className:a.titleText,children:u})}),e.jsxs("div",{className:a.meta,children:[e.jsxs("span",{className:a.start,children:[e.jsx(T,{className:a.id,children:m}),n&&e.jsxs("span",{className:a.fact,children:[e.jsx(k,{value:n.passed,max:n.total,tone:"warning","aria-label":"QA progress","aria-hidden":"true"}),e.jsxs("span",{children:[e.jsx("span",{className:a.srOnly,children:"QA "}),n.passed,"/",n.total]}),n.failed>0&&e.jsxs(e.Fragment,{children:[" ",e.jsxs("span",{className:a.failed,children:["· ",n.failed," failed"]})]})]}),l>0&&e.jsxs("span",{className:a.fact,children:[e.jsx(N,{name:"call_merge",size:"xs"}),e.jsxs("span",{children:[e.jsx("span",{className:a.srOnly,children:"Pull requests: "}),l]})]})]}),e.jsxs("span",{className:a.end,children:[e.jsxs("span",{className:a.priority,children:[e.jsx("span",{className:a.srOnly,children:"Priority: "}),e.jsx(q,{priority:t,appearance:v?"icon-text":"icon"})]}),r?e.jsxs(e.Fragment,{children:[e.jsx(d,{variant:"profile",size:"sm",initial:r.initial,tint:r.tint,"aria-label":r.name,"aria-hidden":"true",className:a.avatar}),e.jsxs("span",{className:a.srOnly,children:["Engineer: ",r.name]})]}):e.jsxs(e.Fragment,{children:[e.jsx(d,{variant:"empty",size:"sm","aria-label":"Unassigned","aria-hidden":"true",className:a.avatar}),e.jsx("span",{className:a.srOnly,children:"Engineer: Unassigned"})]})]})]})]})})});c.displayName="TicketCard";c.__docgenInfo={description:"",methods:[],displayName:"TicketCard",props:{ticketId:{required:!0,tsType:{name:"string"},description:""},title:{required:!0,tsType:{name:"string"},description:""},status:{required:!0,tsType:{name:"union",raw:`| 'backlog'
| 'todo'
| 'in-progress'
| 'in-review'
| 'ready-for-qa'
| 'in-qa'
| 'blocked'
| 'done'`,elements:[{name:"literal",value:"'backlog'"},{name:"literal",value:"'todo'"},{name:"literal",value:"'in-progress'"},{name:"literal",value:"'in-review'"},{name:"literal",value:"'ready-for-qa'"},{name:"literal",value:"'in-qa'"},{name:"literal",value:"'blocked'"},{name:"literal",value:"'done'"}]},description:""},priority:{required:!0,tsType:{name:"PriorityLabelProps['priority']",raw:"PriorityLabelProps['priority']"},description:""},engineer:{required:!0,tsType:{name:"union",raw:"TicketPerson | null",elements:[{name:"Readonly",elements:[{name:"signature",type:"object",raw:`{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}`,signature:{properties:[{key:"name",value:{name:"string",required:!0}},{key:"initial",value:{name:"string",required:!0}},{key:"tint",value:{name:"string",required:!1}},{key:"isYou",value:{name:"boolean",required:!1}}]}}],raw:`Readonly<{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}>`},{name:"null"}]},description:""},onOpen:{required:!0,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},active:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},prCount:{required:!1,tsType:{name:"number"},description:"",defaultValue:{value:"0",computed:!1}},qa:{required:!1,tsType:{name:"Readonly",elements:[{name:"signature",type:"object",raw:`{
  passed: number;
  total: number;
  failed: number;
}`,signature:{properties:[{key:"passed",value:{name:"number",required:!0}},{key:"total",value:{name:"number",required:!0}},{key:"failed",value:{name:"number",required:!0}}]}}],raw:`Readonly<{
  passed: number;
  total: number;
  failed: number;
}>`},description:""}},composes:["Omit"]};export{c as T};

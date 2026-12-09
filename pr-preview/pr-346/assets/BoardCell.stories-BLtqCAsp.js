import{j as t}from"./jsx-runtime-u17CrQMm.js";import{r as T}from"./iframe-4oHV7IUr.js";import{c as v}from"./cn-2dOUpm6k.js";import{c as m}from"./colors-BYtuwbch.js";import{B as G}from"./BoardColumnHeader-DQafhUas.js";import{B as E}from"./Button-B6DqHFrb.js";import{B as R}from"./BoardLaneHeader-CMza-xXs.js";import{T as D}from"./TicketCard-Qs_8Cu4Q.js";import"./preload-helper-m45wn4Tb.js";import"./StatusIcon-v8BMgwcr.js";import"./Icon-CDNctC1x.js";import"./Avatar-BQvw8tey.js";import"./isOpeningClick-t4E33b91.js";import"./TicketId-DRj3mvpO.js";import"./ProgressBar-CT3sOJJ3.js";import"./PriorityLabel-DpcRLgDx.js";const $="_cell_9gtj0_1",A="_blocked_9gtj0_12",P="_list_9gtj0_16",O="_footer_9gtj0_25",L="_collapsed_9gtj0_29",V="_expandable_9gtj0_40",H="_count_9gtj0_48",F="_vertical_9gtj0_57",J="_srOnly_9gtj0_67",i={cell:$,default:"_default_9gtj0_8",blocked:A,list:P,footer:O,collapsed:L,expandable:V,count:H,vertical:F,srOnly:J},c=T.forwardRef(({label:e,count:a,tone:l="default",collapsed:o=!1,collapsedCaption:d,onExpand:u,footer:C,className:_,children:S,...w},x)=>o?t.jsxs("div",{ref:x,className:v(i.cell,i.collapsed,u&&i.expandable,_),...w,role:"presentation","aria-label":void 0,"aria-labelledby":void 0,onClick:u,children:[t.jsxs("span",{className:i.count,children:[t.jsxs("span",{className:i.srOnly,children:[e,": "]}),a]}),d&&t.jsx("span",{className:i.vertical,"aria-hidden":"true",children:d})]}):t.jsxs("div",{ref:x,className:v(i.cell,i[l],_),...w,"aria-label":void 0,"aria-labelledby":void 0,children:[a>0&&t.jsx("ul",{className:i.list,"aria-label":e,children:S}),C&&t.jsx("div",{className:i.footer,children:C})]}));c.displayName="BoardCell";c.__docgenInfo={description:"",methods:[],displayName:"BoardCell",props:{label:{required:!0,tsType:{name:"string"},description:""},count:{required:!0,tsType:{name:"number"},description:""},tone:{required:!1,tsType:{name:"union",raw:"'default' | 'blocked'",elements:[{name:"literal",value:"'default'"},{name:"literal",value:"'blocked'"}]},description:"",defaultValue:{value:"'default'",computed:!1}},collapsed:{required:!1,tsType:{name:"boolean"},description:"",defaultValue:{value:"false",computed:!1}},collapsedCaption:{required:!1,tsType:{name:"string"},description:""},onExpand:{required:!1,tsType:{name:"signature",type:"function",raw:"() => void",signature:{arguments:[],return:{name:"void"}}},description:""},footer:{required:!1,tsType:{name:"ReactNode"},description:""},children:{required:!1,tsType:{name:"ReactNode"},description:""}},composes:["Omit"]};const K="_page_1j2ui_1",Q="_column_1j2ui_6",U="_collapsedColumn_1j2ui_10",W="_emptyCell_1j2ui_16",M="_scroller_1j2ui_20",Y="_grid_1j2ui_25",z="_boardGrid_1j2ui_31",X="_lanesGrid_1j2ui_35",Z="_tall_1j2ui_39",ee="_corner_1j2ui_43",r={page:K,column:Q,collapsedColumn:U,emptyCell:W,scroller:M,grid:Y,boardGrid:z,lanesGrid:X,tall:Z,corner:ee},s={jd:{name:"Jordan D.",initial:"JD",tint:m.avatarTone.profile.steel,isYou:!0},jl:{name:"Jordan L.",initial:"JL",tint:m.avatarTone.profile.plum},sk:{name:"Sam K.",initial:"SK",tint:m.avatarTone.profile.sage},pk:{name:"Priya K.",initial:"PK",tint:m.avatarTone.profile.tan}},q=[{ticketId:"ENG-1080",title:"Evaluate edge function cold starts",status:"backlog",priority:"low",engineer:null},{ticketId:"ENG-1081",title:"Archive stale feature flags",status:"backlog",priority:"low",engineer:s.jl},{ticketId:"ENG-1082",title:"Document on-call escalation paths",status:"backlog",priority:"medium",engineer:s.pk},{ticketId:"ENG-1083",title:"Move the build cache to the new runners",status:"backlog",priority:"low",engineer:s.sk},{ticketId:"ENG-1084",title:"Trim unused gateway routes",status:"backlog",priority:"medium",engineer:null},{ticketId:"ENG-1061",title:"Cache warmup job for top 500 product pages",status:"todo",priority:"low",engineer:s.jd},{ticketId:"ENG-1066",title:"Rate-limit the public search endpoint",status:"todo",priority:"medium",engineer:s.jd},{ticketId:"ENG-1062",title:"Document gateway cache tiers",status:"todo",priority:"low",engineer:s.pk},{ticketId:"ENG-1073",title:"Checkout returns 500 for carts over 50 items",status:"todo",priority:"critical",engineer:s.sk},{ticketId:"ENG-1042",title:"Implement dynamic edge-caching for API responses",status:"in-progress",priority:"high",engineer:s.jd,prCount:1},{ticketId:"ENG-1051",title:"OAuth 2.1 migration for public API clients",status:"in-progress",priority:"critical",engineer:s.jl,prCount:2},{ticketId:"ENG-1063",title:"Gateway returns 502 on large multipart uploads",status:"in-progress",priority:"high",engineer:s.sk,prCount:1},{ticketId:"ENG-1065",title:"Structured logs for the auth service",status:"in-progress",priority:"low",engineer:s.pk},{ticketId:"ENG-1047",title:"Webhook retries must be idempotent",status:"in-review",priority:"high",engineer:s.sk,prCount:1},{ticketId:"ENG-1049",title:"Feature flag for new search ranking",status:"in-review",priority:"medium",engineer:s.jd,prCount:1},{ticketId:"ENG-1074",title:"PII leaking into gateway access logs",status:"in-review",priority:"critical",engineer:s.pk,prCount:1},{ticketId:"ENG-1044",title:"Retry budget for downstream catalog calls",status:"ready-for-qa",priority:"medium",engineer:s.jl},{ticketId:"ENG-1077",title:"Invoice PDFs render blank in Safari",status:"ready-for-qa",priority:"critical",engineer:s.jd},{ticketId:"ENG-1039",title:"Search results ignore category filters",status:"in-qa",priority:"medium",engineer:s.jd,qa:{passed:3,total:5,failed:0}},{ticketId:"ENG-1036",title:"Rate-limit headers missing on 429 responses",status:"in-qa",priority:"high",engineer:s.sk,qa:{passed:4,total:6,failed:0}},{ticketId:"ENG-1075",title:"Token refresh logs users out on mobile",status:"in-qa",priority:"critical",engineer:s.jl,qa:{passed:2,total:5,failed:1}},{ticketId:"ENG-1055",title:"Upgrade Redis client — blocked on infra window",status:"blocked",priority:"high",engineer:s.sk},{ticketId:"ENG-1070",title:"Payment webhook signature check fails for EU merchants",status:"blocked",priority:"critical",engineer:s.jd},{ticketId:"ENG-1071",title:"CDN purge API — waiting on vendor fix",status:"blocked",priority:"medium",engineer:s.jl},{ticketId:"ENG-1072",title:"Migrate session store — needs a maintenance window",status:"blocked",priority:"high",engineer:null},{ticketId:"ENG-1018",title:"Rotate the staging database credentials",status:"done",priority:"low",engineer:s.jd},{ticketId:"ENG-1021",title:"Remove the legacy session cookie",status:"done",priority:"medium",engineer:s.sk},{ticketId:"ENG-1024",title:"Pin gateway TLS ciphers",status:"done",priority:"high",engineer:s.jl},{ticketId:"ENG-1027",title:"Alert on cache hit-rate drops",status:"done",priority:"low",engineer:s.pk}],N=[["backlog","Backlog"],["todo","Todo"],["in-progress","In progress"],["in-review","In review"],["ready-for-qa","Ready for QA"],["in-qa","In QA"],["blocked","Blocked"],["done","Done"]],te=[s.jd,s.jl,s.sk,null];function n(e,a){return q.filter(l=>l.status===e&&(a===void 0||l.engineer===a))}function p(e){return e.map(a=>t.jsx(D,{...a,onOpen:()=>{}},a.ticketId))}const be={title:"Components/BoardCell",component:c,tags:["autodocs"],parameters:{layout:"fullscreen"},args:{label:"In progress",count:n("in-progress").length,tone:"default",collapsed:!1},argTypes:{tone:{control:"select",options:["default","blocked"]},collapsed:{control:"boolean"},count:{control:"number"}},decorators:[e=>t.jsx("div",{className:r.page,children:t.jsx(e,{})})]},g={render:e=>t.jsx("div",{className:r.column,children:t.jsx(c,{...e,children:p(n("in-progress"))})})},h={args:{label:"Blocked",count:n("blocked").length,tone:"blocked"},render:e=>t.jsx("div",{className:r.column,children:t.jsx(c,{...e,children:p(n("blocked"))})})},k={args:{label:"Done",count:n("done").length},render:e=>t.jsx("div",{className:r.column,children:t.jsx(c,{...e,footer:t.jsx(E,{variant:"quiet",children:"Show 1 more"}),children:p(n("done").slice(0,3))})})},y={args:{label:"Ready for QA",count:0},render:e=>t.jsx("div",{className:r.column,children:t.jsx(c,{...e,className:r.emptyCell})})},b={args:{label:"Backlog",count:n("backlog").length,collapsed:!0,collapsedCaption:"Backlog",onExpand:()=>{}},render:e=>t.jsx("div",{className:r.collapsedColumn,children:t.jsx(c,{...e})})},I=new Set(["backlog"]),f={parameters:{testViewport:{width:1920,height:1080}},render:()=>t.jsx("div",{className:r.scroller,children:t.jsxs("div",{className:v(r.grid,r.boardGrid),children:[N.map(([e,a])=>t.jsx(G,{status:e,label:a,count:n(e).length,collapsed:I.has(e)},e)),N.map(([e,a])=>{const l=n(e),o=e==="done"?l.slice(0,3):l;return t.jsx(c,{label:a,count:l.length,tone:e==="blocked"?"blocked":"default",collapsed:I.has(e),collapsedCaption:a,className:r.tall,footer:l.length>o.length?t.jsxs(E,{variant:"quiet",children:["Show ",l.length-o.length," more"]}):void 0,children:p(o)},e)})]})})},B=new Set(["backlog","done"]),j={parameters:{testViewport:{width:1920,height:1080}},render:()=>t.jsx("div",{className:r.scroller,children:t.jsxs("div",{className:v(r.grid,r.lanesGrid),children:[t.jsx("div",{className:r.corner}),N.map(([e,a])=>t.jsx(G,{status:e,label:a,count:n(e).length,collapsed:B.has(e)},e)),te.map((e,a)=>{const l=e?e.name:"Unassigned";return[t.jsx(R,{person:e,count:q.filter(o=>o.engineer===e).length},`${l}-header`),...N.map(([o,d])=>{const u=n(o,e);return t.jsx(c,{label:`${d}, ${l}`,count:u.length,tone:o==="blocked"?"blocked":"default",collapsed:B.has(o),collapsedCaption:a===0?d:void 0,children:p(u)},`${l}-${o}`)})]})]})})};g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: args => <div className={styles.column}>
      <BoardCell {...args}>{cards(inColumn('in-progress'))}</BoardCell>
    </div>
}`,...g.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Blocked',
    count: inColumn('blocked').length,
    tone: 'blocked'
  },
  render: args => <div className={styles.column}>
      <BoardCell {...args}>{cards(inColumn('blocked'))}</BoardCell>
    </div>
}`,...h.parameters?.docs?.source}}};k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Done',
    count: inColumn('done').length
  },
  render: args => <div className={styles.column}>
      <BoardCell {...args} footer={<Button variant="quiet">Show 1 more</Button>}>
        {cards(inColumn('done').slice(0, 3))}
      </BoardCell>
    </div>
}`,...k.parameters?.docs?.source}}};y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Ready for QA',
    count: 0
  },
  render: args => <div className={styles.column}>
      <BoardCell {...args} className={styles.emptyCell} />
    </div>
}`,...y.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    label: 'Backlog',
    count: inColumn('backlog').length,
    collapsed: true,
    collapsedCaption: 'Backlog',
    onExpand: () => {}
  },
  render: args => <div className={styles.collapsedColumn}>
      <BoardCell {...args} />
    </div>
}`,...b.parameters?.docs?.source}}};f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  parameters: {
    testViewport: {
      width: 1920,
      height: 1080
    }
  },
  render: () => <div className={styles.scroller}>
      <div className={cn(styles.grid, styles.boardGrid)}>
        {columns.map(([status, label]) => <BoardColumnHeader key={status} status={status} label={label} count={inColumn(status).length} collapsed={boardCollapsed.has(status)} />)}
        {columns.map(([status, label]) => {
        const list = inColumn(status);
        const shown = status === 'done' ? list.slice(0, 3) : list;
        return <BoardCell key={status} label={label} count={list.length} tone={status === 'blocked' ? 'blocked' : 'default'} collapsed={boardCollapsed.has(status)} collapsedCaption={label} className={styles.tall} footer={list.length > shown.length ? <Button variant="quiet">
                    Show {list.length - shown.length} more
                  </Button> : undefined}>
              {cards(shown)}
            </BoardCell>;
      })}
      </div>
    </div>
}`,...f.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  parameters: {
    testViewport: {
      width: 1920,
      height: 1080
    }
  },
  render: () => <div className={styles.scroller}>
      <div className={cn(styles.grid, styles.lanesGrid)}>
        <div className={styles.corner} />
        {columns.map(([status, label]) => <BoardColumnHeader key={status} status={status} label={label} count={inColumn(status).length} collapsed={lanesCollapsed.has(status)} />)}
        {lanes.map((person, index) => {
        const laneName = person ? person.name : 'Unassigned';
        return [<BoardLaneHeader key={\`\${laneName}-header\`} person={person} count={tickets.filter(ticket => ticket.engineer === person).length} />, ...columns.map(([status, label]) => {
          const list = inColumn(status, person);
          return <BoardCell key={\`\${laneName}-\${status}\`} label={\`\${label}, \${laneName}\`} count={list.length} tone={status === 'blocked' ? 'blocked' : 'default'} collapsed={lanesCollapsed.has(status)} collapsedCaption={index === 0 ? label : undefined}>
                  {cards(list)}
                </BoardCell>;
        })];
      })}
      </div>
    </div>
}`,...j.parameters?.docs?.source}}};const fe=["Default","Blocked","WithFooter","Empty","Collapsed","Board","Lanes"];export{h as Blocked,f as Board,b as Collapsed,g as Default,y as Empty,j as Lanes,k as WithFooter,fe as __namedExportsOrder,be as default};

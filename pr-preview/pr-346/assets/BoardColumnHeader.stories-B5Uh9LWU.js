import{j as e}from"./jsx-runtime-u17CrQMm.js";import{B as n}from"./BoardColumnHeader-DQafhUas.js";import"./iframe-4oHV7IUr.js";import"./preload-helper-m45wn4Tb.js";import"./cn-2dOUpm6k.js";import"./StatusIcon-v8BMgwcr.js";import"./Icon-CDNctC1x.js";const m="_page_tfopc_1",u="_row_tfopc_6",p="_column_tfopc_12",i="_collapsedColumn_tfopc_17",o={page:m,row:u,column:p,collapsedColumn:i},t=[["backlog","Backlog",5],["todo","Todo",3],["in-progress","In progress",4],["in-review","In review",3],["ready-for-qa","Ready for QA",2],["in-qa","In QA",3],["blocked","Blocked",4],["done","Done",4]],j={title:"Components/BoardColumnHeader",component:n,tags:["autodocs"],parameters:{layout:"fullscreen"},args:{status:"in-progress",label:"In progress",count:4,collapsed:!1},argTypes:{status:{control:"select",options:t.map(([s])=>s)},collapsed:{control:"boolean"},count:{control:"number"}},decorators:[s=>e.jsx("div",{className:o.page,children:e.jsx(s,{})})]},a={render:s=>e.jsx("div",{className:o.column,children:e.jsx(n,{...s})})},r={args:{status:"backlog",label:"Backlog",count:5,collapsed:!0},render:s=>e.jsx("div",{className:o.collapsedColumn,children:e.jsx(n,{...s})})},l={render:()=>e.jsx("div",{className:o.row,children:t.map(([s,c,d])=>e.jsx("div",{className:o.column,children:e.jsx(n,{status:s,label:c,count:d})},s))})};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: args => <div className={styles.column}>
      <BoardColumnHeader {...args} />
    </div>
}`,...a.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    status: 'backlog',
    label: 'Backlog',
    count: 5,
    collapsed: true
  },
  render: args => <div className={styles.collapsedColumn}>
      <BoardColumnHeader {...args} />
    </div>
}`,...r.parameters?.docs?.source}}};l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  render: () => <div className={styles.row}>
      {columns.map(([status, label, count]) => <div key={status} className={styles.column}>
          <BoardColumnHeader status={status} label={label} count={count} />
        </div>)}
    </div>
}`,...l.parameters?.docs?.source}}};const y=["Default","Collapsed","AllStatuses"];export{l as AllStatuses,r as Collapsed,a as Default,y as __namedExportsOrder,j as default};

import{j as e}from"./jsx-runtime-u17CrQMm.js";import{m as N,r as p}from"./iframe-jB6HINc0.js";import{w as M}from"./decorators-V5Jv05vT.js";import{B as l}from"./BottomSheet-BzGvjzBH.js";import{B as L}from"./BottomTabBar-C13XLMLN.js";import{N as s}from"./NavItem-Bs_FZ6KV.js";import{P as B}from"./ProjectPicker-CaWNd85N.js";import{S as d}from"./SectionHeader-R5X6mmE3.js";import{A as C}from"./Avatar-DT5IyXLl.js";import{I as P}from"./Icon-C0sGfABl.js";import{S as R}from"./StatusDot-NDoB-dFM.js";import"./preload-helper-u-PNJ61x.js";import"./cn-2dOUpm6k.js";import"./useFocusTrap-BSljFQnT.js";import"./index-Bxh-pNe4.js";import"./index-Cmkwr6mn.js";import"./sanitizeHref-Bnrf33AA.js";import"./SearchInput-D7Y8iOLn.js";const I="_section_6ho5j_1",D="_projectRow_6ho5j_7",W="_projectLabel_6ho5j_24",A="_profileRow_6ho5j_28",O="_nameBlock_6ho5j_35",E="_name_6ho5j_35",F="_email_6ho5j_47",T="_workspaceNav_6ho5j_53",z="_statusRow_6ho5j_57",G="_statusLabel_6ho5j_64",H="_slider_6ho5j_69",U="_panel_6ho5j_74",V="_longList_6ho5j_79",X="_longRow_6ho5j_85",J="_footer_6ho5j_97",K="_footerInput_6ho5j_105",Q="_footerSend_6ho5j_117",o={section:I,projectRow:D,projectLabel:W,profileRow:A,nameBlock:O,name:E,email:F,workspaceNav:T,statusRow:z,statusLabel:G,slider:H,panel:U,longList:V,longRow:X,footer:J,footerInput:K,footerSend:Q},ge={title:"Components/BottomSheet",component:l,tags:["autodocs"],argTypes:{fullHeight:{description:"Expands the sheet to fill the viewport (no rounded corners, no max-height). Use for search or full-screen takeovers."},footer:{control:!1,description:"Pinned below the scrolling content. Use for a composer or an action row that must stay reachable in a long sheet."}},decorators:[M("mobile")],parameters:{layout:"fullscreen",viewport:{options:N},docs:{description:{component:"A modal dialog that slides up from the bottom edge. Content-driven height with a max-height cap. Closes via backdrop tap, Escape key, or drag-down gesture. Renders via a portal with focus trap and scroll lock. Use for mobile menus, action sheets, and contextual content that does not warrant a full-screen takeover."}}}};function S({children:a}){const[t,i]=p.useState(!1),r=()=>i(c=>!c);return e.jsx(e.Fragment,{children:a(t,r)})}const m={render:()=>e.jsx(S,{children:(a,t)=>e.jsxs(e.Fragment,{children:[e.jsx("div",{style:{padding:24},children:e.jsx("button",{type:"button",onClick:t,children:"Open sheet"})}),e.jsx(l,{open:a,onClose:t,"aria-label":"Demo sheet",children:e.jsx("p",{style:{margin:0},children:"Sheet content goes here."})})]})})},h={render:()=>e.jsx(l,{open:!0,onClose:()=>{},"aria-label":"Demo sheet",children:e.jsx("p",{style:{margin:0},children:"Sheet content goes here."})})},u={render:()=>e.jsx(l,{open:!0,onClose:()=>{},"aria-label":"Sheet with a footer",footer:e.jsxs("div",{className:o.footer,children:[e.jsx("input",{className:o.footerInput,placeholder:"Comment…","aria-label":"Comment"}),e.jsx("button",{type:"button",className:o.footerSend,children:"Send"})]}),children:e.jsx("ul",{className:o.longList,children:Array.from({length:24},(a,t)=>e.jsx("li",{children:e.jsxs("button",{type:"button",className:o.longRow,children:["Scrolling row ",t+1]})},t))})})},q=[{value:"eng-core",label:"Engineering Core",initial:"E",avatarColor:"var(--ds-color-avatar-tone-project-ocean)"},{value:"mudatec",label:"Mudatec",initial:"M",avatarColor:"var(--ds-color-avatar-tone-project-warm)"},{value:"tasksgo",label:"TasksGo",initial:"T",avatarColor:"var(--ds-color-avatar-tone-project-slate)"}];function Y({onSwitchProject:a,projectLabel:t,projectInitial:i,projectColor:r}){return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:o.section,children:[e.jsx(d,{headingLevel:3,children:"Project"}),e.jsxs("button",{type:"button",className:o.projectRow,onClick:a,children:[e.jsx(C,{initial:i,variant:"project","aria-label":t,tint:r}),e.jsx("span",{className:o.projectLabel,children:t}),e.jsx(P,{name:"chevron_right",size:"sm"})]})]}),e.jsxs("div",{className:o.section,children:[e.jsx(d,{headingLevel:3,children:"Account"}),e.jsxs("div",{className:o.profileRow,children:[e.jsx(C,{initial:"AP",variant:"profile","aria-label":"Ale Paez"}),e.jsxs("div",{className:o.nameBlock,children:[e.jsx("span",{className:o.name,children:"Ale Paez"}),e.jsx("span",{className:o.email,children:"ale@example.com"})]})]})]}),e.jsxs("div",{className:o.section,children:[e.jsx(d,{headingLevel:3,children:"Workspace"}),e.jsxs("nav",{"aria-label":"Workspace navigation",className:o.workspaceNav,children:[e.jsx(s,{icon:"settings",label:"Settings",href:"#settings"}),e.jsx(s,{icon:"help",label:"Support",href:"#support"})]})]}),e.jsxs("div",{children:[e.jsx(d,{headingLevel:3,children:"System Status"}),e.jsxs("div",{className:o.statusRow,children:[e.jsx(R,{variant:"active",label:"Operational"}),e.jsx("span",{className:o.statusLabel,children:"Stable"})]})]})]})}function y({projects:a=q}){const[t,i]=p.useState(!1),[r,c]=p.useState("menu"),[x,w]=p.useState("eng-core"),[k,g]=p.useState(""),_=()=>{const n=!t;i(n),n||(c("menu"),g(""))},f=a.find(n=>n.value===x);return e.jsxs(e.Fragment,{children:[e.jsxs(L,{"aria-label":"Main navigation",children:[e.jsx(s,{icon:"task_alt",activeIcon:"check_circle",label:"Tasks",href:"#tasks",orientation:"vertical",active:!0}),e.jsx(s,{icon:"confirmation_number",activeIcon:"confirmation_number_filled",label:"Tickets",href:"#tickets",orientation:"vertical"}),e.jsx(s,{icon:"description",activeIcon:"description_filled",label:"Docs",href:"#docs",orientation:"vertical"}),e.jsx(s,{icon:"more_horiz",label:"More",href:"#more",orientation:"vertical",onClick:n=>{n.preventDefault(),_()}})]}),e.jsx(l,{open:t,onClose:_,"aria-label":r==="menu"?"More menu":"Switch project",children:e.jsx("div",{style:{overflowX:"clip"},children:e.jsxs("div",{className:o.slider,style:{transform:r==="picker"?"translateX(-100%)":"translateX(0)"},children:[e.jsx("div",{className:o.panel,inert:r!=="menu"||void 0,children:e.jsx(Y,{onSwitchProject:()=>c("picker"),projectLabel:f?.label??"",projectInitial:f?.initial??"",projectColor:f?.avatarColor})}),e.jsx("div",{className:o.panel,inert:r!=="picker"||void 0,children:r==="picker"&&e.jsx(B,{projects:a,value:x,onSelect:w,onBack:()=>{c("menu"),g("")},query:k,onQueryChange:g})})]})})})]})}const v={render:()=>e.jsx(y,{})},Z=[{value:"eng-core",label:"Engineering Core",initial:"E",avatarColor:"var(--ds-color-avatar-tone-project-ocean)"},{value:"mudatec",label:"Mudatec",initial:"M",avatarColor:"var(--ds-color-avatar-tone-project-warm)"},{value:"tasksgo",label:"TasksGo",initial:"T",avatarColor:"var(--ds-color-avatar-tone-project-slate)"},{value:"atlas",label:"Atlas Platform",initial:"A",avatarColor:"var(--ds-color-avatar-tone-project-moss)"},{value:"beacon",label:"Beacon Analytics",initial:"B",avatarColor:"var(--ds-color-avatar-tone-project-bronze)"},{value:"coral",label:"Coral Design System",initial:"C",avatarColor:"var(--ds-color-avatar-tone-project-clay)"},{value:"delta",label:"Delta Infra",initial:"D",avatarColor:"var(--ds-color-avatar-tone-project-steel-dark)"},{value:"echo",label:"Echo Notifications",initial:"E",avatarColor:"var(--ds-color-avatar-tone-project-violet)"},{value:"falcon",label:"Falcon Deploys",initial:"F",avatarColor:"var(--ds-color-avatar-tone-project-fern)"},{value:"granite",label:"Granite Storage",initial:"G",avatarColor:"var(--ds-color-avatar-tone-project-sand)"},{value:"harbor",label:"Harbor Gateway",initial:"H",avatarColor:"var(--ds-color-avatar-tone-project-indigo)"},{value:"iris",label:"Iris Identity",initial:"I",avatarColor:"var(--ds-color-avatar-tone-project-teal)"},{value:"jade",label:"Jade Observability",initial:"J",avatarColor:"var(--ds-color-avatar-tone-project-mauve)"},{value:"kite",label:"Kite Mobile",initial:"K",avatarColor:"var(--ds-color-avatar-tone-project-denim)"},{value:"lunar",label:"Lunar Billing",initial:"L",avatarColor:"var(--ds-color-avatar-tone-project-orchid)"}],j={render:()=>e.jsx(y,{projects:Z})};function $(){return e.jsx(e.Fragment,{children:Array.from({length:20},(a,t)=>e.jsxs("div",{className:o.section,children:["Item ",t+1]},t))})}const b={render:()=>e.jsx(S,{children:(a,t)=>e.jsxs(e.Fragment,{children:[e.jsx("div",{style:{padding:24},children:e.jsx("button",{type:"button",onClick:t,children:"Open sheet with scrollable content"})}),e.jsx(l,{open:a,onClose:t,"aria-label":"Scrollable sheet",children:e.jsx($,{})})]})})};m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <Wrapper>
      {(open, toggle) => <>
          <div style={{
        padding: 24
      }}>
            <button type="button" onClick={toggle}>
              Open sheet
            </button>
          </div>
          <BottomSheet open={open} onClose={toggle} aria-label="Demo sheet">
            <p style={{
          margin: 0
        }}>Sheet content goes here.</p>
          </BottomSheet>
        </>}
    </Wrapper>
}`,...m.parameters?.docs?.source}}};h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  render: () => <BottomSheet open onClose={() => {}} aria-label="Demo sheet">
      <p style={{
      margin: 0
    }}>Sheet content goes here.</p>
    </BottomSheet>
}`,...h.parameters?.docs?.source}}};u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  render: () => <BottomSheet open onClose={() => {}} aria-label="Sheet with a footer" footer={<div className={styles.footer}>
          <input className={styles.footerInput} placeholder="Comment…" aria-label="Comment" />
          <button type="button" className={styles.footerSend}>
            Send
          </button>
        </div>}>
      <ul className={styles.longList}>
        {Array.from({
        length: 24
      }, (_, index) => <li key={index}>
            <button type="button" className={styles.longRow}>
              Scrolling row {index + 1}
            </button>
          </li>)}
      </ul>
    </BottomSheet>
}`,...u.parameters?.docs?.source}}};v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  render: () => <MoreMenuWithPicker />
}`,...v.parameters?.docs?.source}}};j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => <MoreMenuWithPicker projects={manyProjects} />
}`,...j.parameters?.docs?.source}}};b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  render: () => <Wrapper>
      {(open, toggle) => <>
          <div style={{
        padding: 24
      }}>
            <button type="button" onClick={toggle}>
              Open sheet with scrollable content
            </button>
          </div>
          <BottomSheet open={open} onClose={toggle} aria-label="Scrollable sheet">
            <LongContent />
          </BottomSheet>
        </>}
    </Wrapper>
}`,...b.parameters?.docs?.source}}};const fe=["Default","Open","WithFooter","MoreMenu","MoreMenuManyProjects","WithLongContent"];export{m as Default,v as MoreMenu,j as MoreMenuManyProjects,h as Open,u as WithFooter,b as WithLongContent,fe as __namedExportsOrder,ge as default};

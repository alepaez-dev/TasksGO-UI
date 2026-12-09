import{j as a}from"./jsx-runtime-u17CrQMm.js";import{r as d}from"./iframe-4oHV7IUr.js";import{c}from"./cn-2dOUpm6k.js";import{A as t}from"./Avatar-BQvw8tey.js";const g="_lane_1mngg_1",p="_avatar_1mngg_14",y="_name_1mngg_18",_="_you_1mngg_32",v="_count_1mngg_43",n={lane:g,avatar:p,name:y,you:_,count:v},f={2:"h2",3:"h3",4:"h4"},i=d.forwardRef(({person:e,count:r,headingLevel:s=2,className:l,...o},m)=>{const u=f[s]??"h2";return a.jsxs("div",{ref:m,className:c(n.lane,l),...o,children:[e?a.jsx(t,{variant:"profile",size:"sm",initial:e.initial,tint:e.tint,"aria-label":e.name,"aria-hidden":"true",className:n.avatar}):a.jsx(t,{variant:"empty",size:"sm","aria-label":"Unassigned","aria-hidden":"true",className:n.avatar}),a.jsx(u,{className:n.name,children:e?e.name:"Unassigned"}),e?.isYou&&a.jsx("span",{className:n.you,children:"You"}),a.jsx("span",{className:n.count,children:r})]})});i.displayName="BoardLaneHeader";i.__docgenInfo={description:"",methods:[],displayName:"BoardLaneHeader",props:{person:{required:!0,tsType:{name:"union",raw:"TicketPerson | null",elements:[{name:"Readonly",elements:[{name:"signature",type:"object",raw:`{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}`,signature:{properties:[{key:"name",value:{name:"string",required:!0}},{key:"initial",value:{name:"string",required:!0}},{key:"tint",value:{name:"string",required:!1}},{key:"isYou",value:{name:"boolean",required:!1}}]}}],raw:`Readonly<{
  name: string;
  initial: string;
  tint?: string;
  isYou?: boolean;
}>`},{name:"null"}]},description:""},count:{required:!0,tsType:{name:"number"},description:""},headingLevel:{required:!1,tsType:{name:"union",raw:"keyof typeof HEADING_TAG",elements:[{name:"literal",value:"2"},{name:"literal",value:"3"},{name:"literal",value:"4"}]},description:"",defaultValue:{value:"2",computed:!1}}},composes:["HTMLAttributes"]};export{i as B};

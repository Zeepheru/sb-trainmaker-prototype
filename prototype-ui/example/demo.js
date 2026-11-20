import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {components as UI, TooltipPortal} from '../src/index.js';
const h = React.createElement;
const {Button,Card,CardHeader,CardTitle,CardDescription,CardContent,Input,Label,Badge,Progress,Slider,Switch,TooltipProvider,Tooltip,TooltipTrigger,TooltipContent,SubwayButton,MainMenuButton} = UI;
function App() {
  const [dark,setDark] = useState(false), [name,setName] = useState('Central Line');
  const [fare,setFare] = useState('2.50'), [trains,setTrains] = useState([40]);
  const [enabled,setEnabled] = useState(true), [message,setMessage] = useState('Ready to prototype.');
  const panel = (title,description,...children) => h(Card,null,h(CardHeader,null,h(CardTitle,null,title),h(CardDescription,null,description)),h(CardContent,{className:'demo-stack'},...children));
  return h(TooltipProvider,{delayDuration:150},h('main',null,
    h('header',null,h('div',null,h('h1',null,'Subway Builder UI'),h('p',null,'Standalone components · game version 1.7.22')),
      h(Button,{variant:'outline',onClick:()=>{document.documentElement.classList.toggle('dark',!dark);setDark(!dark);}},dark?'Light theme':'Dark theme')),
    h('div',{className:'demo-grid'},
      panel('Buttons & badges','Variants exported by the game API.',
        h('div',{className:'demo-row'},...['default','secondary','outline','ghost','link','destructive'].map(variant=>h(Button,{key:variant,variant,onClick:()=>setMessage(`${variant} button clicked`)},variant))),
        h('div',{className:'demo-row'},h(Button,{size:'sm'},'Small'),h(Button,{size:'lg'},'Large'),h(Button,{disabled:true},'Disabled')),
        h('div',{className:'demo-row'},...['default','secondary','outline','destructive'].map(variant=>h(Badge,{key:variant,variant},variant)))),
      panel('Route settings','Controlled inputs, switches and range sliders.',
        h('div',{className:'demo-field'},h(Label,{htmlFor:'route-name'},'Route name'),h(Input,{id:'route-name',value:name,onChange:e=>setName(e.target.value)})),
        h('div',{className:'demo-field'},h(Label,{htmlFor:'fare'},'Base fare'),h(Input,{id:'fare',prefix:'$',suffix:'per trip',value:fare,onChange:e=>setFare(e.target.value)})),
        h('div',{className:'demo-row'},h(Switch,{id:'service',checked:enabled,onCheckedChange:setEnabled}),h(Label,{htmlFor:'service'},'Service enabled')),
        h('div',{className:'demo-field'},h(Label,{htmlFor:'trains'},`Train allocation: ${trains[0]}%`),h(Slider,{id:'trains',value:trains,onValueChange:setTrains,onValueCommit:v=>setMessage(`Allocation committed: ${v[0]}%`),min:0,max:100,step:5})),
        h(Progress,{value:trains[0],'aria-label':'Train allocation'})),
      panel('Subway signs','Original arrow geometry and menu sizing.',
        h(SubwayButton,{text:'Continue',sideText:'Central Line',onClick:()=>setMessage(`Continue ${name}`)}),
        h(SubwayButton,{text:'Exit',sideText:'to street',variant:'exit',onClick:()=>setMessage('Exit clicked')}),
        h(MainMenuButton,{text:'Build a network',onClick:()=>setMessage('Build clicked')})),
      panel('Tooltips & typography','Hover or focus the trigger. Local TeX Gyre fonts are bundled.',
        h(Tooltip,null,h(TooltipTrigger,{asChild:true},h(Button,{variant:'outline'},'Route information')),h(TooltipPortal,null,h(TooltipContent,{side:'top'},'Uses the standalone tooltip and portal.'))),
        h('p',{className:'font-tex-gyre'},'TeX Gyre Heros · Regular and bold'),
        h('p',{className:'font-tex-gyre-cn'},'TeX Gyre Heros Condensed · Platform 01'),
        h(Input,{disabled:true,value:'Disabled input',readOnly:true,'aria-label':'Disabled example'}))),
    h('p',{role:'status',className:'demo-status'},message)));
}
createRoot(document.getElementById('root')).render(h(App));

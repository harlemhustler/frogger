import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const make=(dataset={})=>({dataset,children:[],handlers:{},classList:{toggle(){}},attrs:{},disabled:false,
 addEventListener(t,fn){this.handlers[t]=fn},setAttribute(k,v){this.attrs[k]=v},
 hasAttribute(k){return Object.keys(this.dataset).some(p=>'data-'+p.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())===k)},
 closest(){return this},append(c){this.children.push(c)},replaceChildren(...cs){this.children=cs},focus(){},
 get lastElementChild(){return this.children.at(-1)},querySelector(){return this.children[0]},
 querySelectorAll(){return this.children.flatMap(c=>c.children||[])}
});
const panel=make(),scene=make(), map={};
const keys=['operation','criteria','variants','add-variant','proceed','criteria-status','run','download','chain','folder-title','folder-status','slide','position','picker'];
for(const k of keys)map['[data-frogger-'+k+']']=make({['frogger'+k.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join('')]:''});
for(const [k,v] of [['folder','source'],['slide-by','-1'],['slide-by','1']])map['[data-frogger-'+k+'="'+v+'"]']=make();
const tabs=Array.from({length:4},(_,i)=>make({froggerStep:String(i)}));
panel.querySelector=s=>map[s];panel.querySelectorAll=s=>s==='[data-frogger-step]'?tabs:[];
scene.querySelectorAll=()=>[panel];
let connects=0,disposed=0,health=0;
const window={GorgonConnections:{create:()=>({async connect(){connects++},async request(){health++},dispose(){disposed++}})}};
vm.runInNewContext(fs.readFileSync(fileURLToPath(new URL('./gorgon-frogger.js',import.meta.url)),'utf8'),{FileReader:class {readAsDataURL(){this.result='data:image/png;base64,aW1hZ2U=';this.onload()}},window,document:{querySelectorAll:()=>[scene],createElement:()=>make()}});
const click=k=>panel.handlers.click({target:map['[data-frogger-'+k+']']});
const input=(index,value)=>{const el=map['[data-frogger-variants]'].children[index].children[0];el.value=value;panel.handlers.input({target:el})};
map['[data-frogger-operation]'].handlers.change({target:{value:'sort'}});
assert.equal(map['[data-frogger-variants]'].children.length,155);
assert.deepEqual(map['[data-frogger-variants]'].children.map(label=>label.children[0].value),["Baby Blue", "Black", "Burnt Brown", "Burnt Orange", "Deep Moss Green", "Deep Purple", "Gold", "Grey", "Lavender", "Navy Blue", "Pink", "Red", "Soft Olive", "Teal", "White", "Yellow", "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige", "bisque", "blanchedalmond", "blue", "blueviolet", "brown", "burlywood", "cadetblue", "chartreuse", "chocolate", "coral", "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan", "darkgoldenrod", "darkgray", "darkgreen", "darkgrey", "darkkhaki", "darkmagenta", "darkolivegreen", "darkorange", "darkorchid", "darkred", "darksalmon", "darkseagreen", "darkslateblue", "darkslategray", "darkslategrey", "darkturquoise", "darkviolet", "deeppink", "deepskyblue", "dimgray", "dimgrey", "dodgerblue", "firebrick", "floralwhite", "forestgreen", "fuchsia", "gainsboro", "ghostwhite", "goldenrod", "gray", "green", "greenyellow", "honeydew", "hotpink", "indianred", "indigo", "ivory", "khaki", "lavenderblush", "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan", "lightgoldenrodyellow", "lightgray", "lightgreen", "lightgrey", "lightpink", "lightsalmon", "lightseagreen", "lightskyblue", "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow", "lime", "limegreen", "linen", "magenta", "maroon", "mediumaquamarine", "mediumblue", "mediumorchid", "mediumpurple", "mediumseagreen", "mediumslateblue", "mediumspringgreen", "mediumturquoise", "mediumvioletred", "midnightblue", "mintcream", "mistyrose", "moccasin", "navajowhite", "navy", "oldlace", "olive", "olivedrab", "orange", "orangered", "orchid", "palegoldenrod", "palegreen", "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru", "plum", "powderblue", "purple", "rebeccapurple", "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown", "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue", "slategray", "slategrey", "snow", "springgreen", "steelblue", "tan", "thistle", "tomato", "turquoise", "violet", "wheat", "whitesmoke", "yellowgreen"]);
input(0,'');await click('proceed');assert.match(map['[data-frogger-folder-status]'].textContent,/valid/);
input(0,'Navy Blue');await click('add-variant');assert.equal(map['[data-frogger-variants]'].children.length,156);input(155,'Olive Green');input(0,'Baby Blue');await click('proceed');
assert.match(map['[data-frogger-criteria-status]'].textContent,/Ready: Baby Blue, Black/);
assert.equal(map['[data-frogger-run]'].disabled,true);
const command=async command=>scene.handlers['gorgon-command']({detail:{command,report(){}}});
await command('Start');assert.equal(connects,1);assert.equal(map['[data-frogger-run]'].disabled,true,'Missing source and destination keep Run disabled');
await command('Diagnose');assert.equal(health,1);
input(1,'navy blue');await click('proceed');assert.match(map['[data-frogger-folder-status]'].textContent,/different/);assert.equal(map['[data-frogger-run]'].disabled,true);
input(1,'Black');await click('proceed');await command('Stop');assert.equal(disposed,1);assert.equal(map['[data-frogger-run]'].disabled,true);
await command('Restart');assert.equal(connects,2);assert.equal(map['[data-frogger-run]'].disabled,true,'Missing source and destination keep Run disabled');
const sourceButton=map['[data-frogger-folder="source"]'];
sourceButton.dataset.froggerFolder='source';
const sourcePicker=map['[data-frogger-picker]'];
let openedSynchronously=false;
sourcePicker.removeAttribute=key=>delete sourcePicker.attrs[key];
sourcePicker.click=()=>{openedSynchronously=true};
window.GorgonFroggerDrive={chooseSource(onDevice){onDevice();return Promise.resolve({provider:'device'});}};
const sourceAction=panel.handlers.click({target:sourceButton});
assert.equal(openedSynchronously,true,'The original source tap must open the iPad picker before an await');
assert.equal(sourcePicker.attrs.webkitdirectory,'');
assert.equal(sourcePicker.multiple,true);
await sourceAction;
console.log('Passed direct synchronous iPad source-folder selection.');
console.log('Passed variant add/proceed/duplicate validation, edit invalidation, and Start/Stop/Restart/Diagnose connectivity.');

let sourceKind, sourceLoaded=false;
window.GorgonFroggerDrive={
 async chooseSource(){return {provider:'drive'}},
 async chooseFolder(kind){sourceKind=kind;return {id:'drive-source',name:'Artwork',drive:true}},
 async readSource(){sourceLoaded=true;return [{name:'Art Soft_Olive.png'}]}
};
await panel.handlers.click({target:sourceButton});
assert.equal(sourceKind,'source');
assert.equal(sourceLoaded,true);
console.log('Passed Drive source authorization, shared folder picker and image loading.');

map['[data-frogger-folder="destination"]']=make({froggerFolder:'destination'});
window.GorgonFroggerDrive.chooseDestination=async()=>({device:true,name:'Test folder',handle:{}});
await panel.handlers.click({target:map['[data-frogger-folder="destination"]']});
assert.equal(map['[data-frogger-run]'].disabled,false,'Valid source, destination and defaults enable Run');
await command('Stop');
assert.equal(map['[data-frogger-run]'].disabled,false,'Run can establish its own connection');
assert.equal(map['[data-frogger-chain]'].hidden,false,'Chain stays visible beside Run');
assert.equal(map['[data-frogger-chain]'].disabled,false,'Selected destination enables Chain planning');
console.log('PASS Run readiness without Proceed or Quick Actions, and visible Chain.');
let autoConnected=0, sortedRequest=0, savedResult=0;
window.GorgonConnections.create=()=>({async connect(){autoConnected++},async request(path){assert.equal(path,'run');sortedRequest++;return {outputFiles:[]}}});
window.GorgonFroggerDrive.saveDevice=async()=>{savedResult++};
window.GorgonFroggerDrive.sort=async(files,folders)=>{sortedRequest++;return {outputFiles:[]}};
await click('run');
assert.equal(autoConnected,0,'Sort must never open the legacy backend connection');
assert.equal(sortedRequest,1);
assert.equal(savedResult,1);
console.log('PASS Run sorts and saves without any backend connection or sign-in.');
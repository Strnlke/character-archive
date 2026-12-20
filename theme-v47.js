/* Device appearance: no writer identity, story data, or file-system writes. */
const CB47_DEVICE_KEY='character-bookshelf-display-v47';
function cb47NormalizeDevice(raw){
 const x=raw&&typeof raw==='object'?raw:{};
 return {theme:['dark','light','system'].includes(x.theme)?x.theme:'dark',splitRatio:Number.isFinite(x.splitRatio)?Math.min(65,Math.max(35,Math.round(x.splitRatio))):50};
}
function cb47ReadDevice(){try{return cb47NormalizeDevice(JSON.parse(localStorage.getItem(CB47_DEVICE_KEY)||'null'));}catch{return cb47NormalizeDevice(null);}}
let cb47Device=cb47ReadDevice(),cb47DeviceOK=true;
const cb47System=typeof matchMedia==='function'?matchMedia('(prefers-color-scheme: light)'):null;
function cb47ResolvedTheme(p=cb47Device){return p.theme==='system'?(cb47System?.matches?'light':'dark'):p.theme;}
function cb47ApplyDevice(){
 const theme=cb47ResolvedTheme();
 document.documentElement.dataset.cbTheme=theme;
 const frame=document.getElementById('worldMapsHostFrame');
 try{if(frame?.contentDocument?.documentElement)frame.contentDocument.documentElement.dataset.cbTheme=theme;}catch{/* iframe independently reads the local appearance preference. */}
 if(typeof ms47ApplyRatio==='function')ms47ApplyRatio();
}
function cb47SaveDevice(patch){
 cb47Device=cb47NormalizeDevice({...cb47Device,...patch});
 try{localStorage.setItem(CB47_DEVICE_KEY,JSON.stringify(cb47Device));cb47DeviceOK=true;}catch{cb47DeviceOK=false;}
 cb47ApplyDevice();return cb47DeviceOK;
}
cb47ApplyDevice();
cb47System?.addEventListener?.('change',()=>{if(cb47Device.theme==='system')cb47ApplyDevice();});
window.addEventListener('storage',e=>{if(e.key===CB47_DEVICE_KEY){cb47Device=cb47ReadDevice();cb47ApplyDevice();}});

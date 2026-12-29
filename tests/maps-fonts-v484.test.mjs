import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FONT_CATALOG,MAP_FONTS,FONT_STACKS,FONT_GROUPS,bundledFontsForMap,fontExportData} from '../world-maps-fonts-v484.mjs';
import {textAttributes} from '../world-maps-live-v481.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
const provenance=JSON.parse(read('fonts/FONT_PROVENANCE.json'));
test('every bundled face is present, unmodified by packaging, licensed and declared in CSS',()=>{
 const css=read('map-fonts-v484.css').toString();const fonts=Object.values(FONT_CATALOG).filter(f=>f.faces);assert.equal(fonts.length,14);assert.equal(provenance.length,47);
 for(const font of fonts){assert.match(read(font.license).toString(),/SIL OPEN FONT LICENSE/i);for(const face of font.faces){const info=provenance.find(p=>p.file===face.path);assert.ok(info);assert.equal(createHash('sha256').update(read(face.path)).digest('hex'),info.sha256);assert.match(info.licenseMetadata,/SIL Open Font License/i);assert.ok(css.includes('url("'+face.path+'")'));assert.equal(info.license,font.license);}}
});
test('catalog preserves original IDs, grouped options exactly once, and no embedded device binaries',()=>{
 const keys=Object.keys(MAP_FONTS);assert.equal(keys.length,26);assert.deepEqual(Object.values(FONT_GROUPS).flat().sort(),keys.sort());for(const key of ['sans','serif','mono','classic','humanist','modern'])assert.ok(Object.hasOwn(MAP_FONTS,key));
 assert.equal(Object.values(FONT_CATALOG).filter(f=>!f.faces).length,12);for(const [key,font] of Object.entries(FONT_CATALOG)){assert.equal(textAttributes({fontFamily:key})['font-family'],FONT_STACKS[key]);if(!font.faces)assert.equal(font.license,undefined);}
 assert.equal(textAttributes({fontFamily:'__proto__'})['font-family'],'sans-serif');
});
test('export embeds only the used bundled font faces, deduplicated with original license texts',async()=>{
 const objects=[{kind:'text',fontFamily:'inter'},{kind:'text',fontFamily:'inter'},{kind:'text',fontFamily:'calibri'},{kind:'stamp',fontFamily:'lora'},{kind:'text',fontFamily:'unknown'}];
 assert.deepEqual(bundledFontsForMap(objects),['inter']);const dataPaths=[],licenses=[];const result=await fontExportData(objects,async path=>{dataPaths.push(path);return 'data:font/ttf;base64,AAAA';},async path=>{licenses.push(path);return read(path).toString();});
 assert.equal(dataPaths.length,FONT_CATALOG.inter.faces.length);assert.deepEqual(licenses,[FONT_CATALOG.inter.license]);assert.match(result.css,/@font-face/);assert.match(result.notices,/SIL OPEN FONT LICENSE/i);assert.doesNotMatch(result.css,/Calibri|Lora/);
 assert.deepEqual(await fontExportData([{kind:'text',fontFamily:'sans'}],()=>{throw Error('No device file reads')},()=>{throw Error('No device license reads')}),{css:'',notices:''});
});
test('all font IDs survive map validation and JSON serialization; unknown IDs are rejected',async()=>{
 const {newMap,validate}=await import('../world-maps-core.mjs');const map=newMap({title:'Font validation'});
 map.objects=Object.keys(MAP_FONTS).map((fontFamily,i)=>({id:'f'+i,kind:'text',fontFamily,text:'Sample',x:100,y:i*20,fontSize:16}));
 assert.equal(validate(JSON.parse(JSON.stringify(map))),true);
 map.objects[0].fontFamily='arbitrary-font';assert.throws(()=>validate(map),/Invalid map typeface/);
});

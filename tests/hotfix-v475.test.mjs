import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const app=src('app.js'),css=src('design-v471.css'),html=src('index.html');
const helpers=app.slice(app.indexOf('function msFindNormalize('),app.indexOf('function msFindPaint('));
function fixture(parts){
 const nodes=parts.map(data=>({data,length:data.length}));
 const base=nodes.map((_,i)=>nodes.slice(0,i).reduce((n,x)=>n+x.length,0));
 const text=parts.join('');
 const doc={createTreeWalker:()=>{let i=0;return {nextNode:()=>nodes[i++]||null}},createRange:()=>({
  setStart(node,i){assert.ok(i>=0&&i<node.length);this.start=[nodes.indexOf(node),i]},
  setEnd(node,i){assert.ok(i>0&&i<=node.length);this.end=[nodes.indexOf(node),i]},
  toString(){return text.slice(base[this.start[0]]+this.start[1],base[this.end[0]]+this.end[1])}
 })};
 const context=vm.createContext({document:doc,NodeFilter:{SHOW_TEXT:4},nodes,MS_FIND_LIMIT:10000});
 vm.runInContext(helpers,context);
 return {find:(query,limit=10000)=>context.msFindRanges(nodes,query,limit),nodes,text};
}
test('QC phrase matches with a non-breaking space before flower; both partial and full queries resolve',()=>{
 const f=fixture(['Before. “MOM! I found the\u00a0flower!” After.']);
 const partial=f.find('Mom! I found the'),full=f.find('Mom! I found the flower');
 assert.equal(partial.length,1);assert.equal(full.length,1);
 assert.equal(full[0].toString(),'MOM! I found the\u00a0flower');
 assert.equal(f.nodes[0].data,f.text);
});
test('mixed Word spaces, tabs, manual line breaks, and Unicode narrow spaces match one normal space',()=>{
 const gap='\u00a0\t \n\u202f\u2009';
 const f=fixture(['MOM! I found the'+gap+'flower!']);
 assert.equal(f.find('Mom! I found the flower')[0].toString(),'MOM! I found the'+gap+'flower');
 assert.equal(f.find('  Mom!\tI found  the flower  ')[0].toString(),'MOM! I found the'+gap+'flower');
});
test('ignore soft hyphens, zero-width spaces, word joiners and BOM within words while retaining original range',()=>{
 const f=fixture(['A fl\u00ado\u200b','w\u2060e\ufeffr and flower.']);
 const m=f.find('flower');assert.equal(m.length,2);
 assert.equal(m[0].toString(),'fl\u00ado\u200bw\u2060e\ufeffr');
 assert.deepEqual(m[0].start,[0,2]);assert.deepEqual(m[0].end,[1,5]);
 assert.equal(m[1].toString(),'flower');
});
test('whitespace and invisible formatting spanning multiple nodes keeps precise first and last offsets',()=>{
 const f=fixture(['a START',' \u200b','\u00a0','', '\tEND',' tail']);
 const m=f.find('start end');assert.equal(m.length,1);
 assert.deepEqual(m[0].start,[0,2]);assert.deepEqual(m[0].end,[4,4]);
 assert.equal(m[0].toString(),'START \u200b\u00a0\tEND');
 assert.deepEqual(f.nodes.map(n=>n.data),['a START',' \u200b','\u00a0','', '\tEND',' tail']);
});
test('literal punctuation remains significant and regular expression syntax is never interpreted',()=>{
 const f=fixture(['A [road]. [road]? A café. A cafe. A c++ (a). a.*']);
 assert.equal(f.find('[ROAD].').length,1);
 assert.equal(f.find('c++ (a)')[0].toString(),'c++ (a)');
 assert.equal(f.find('a.*').length,1);
 assert.equal(f.find('a cafe').length,1);
 assert.equal(f.find('a café').length,1);
 assert.equal(f.find('a road').length,0);
});
test('match ordering and cap remain correct after skipped characters or folded whitespace',()=>{
 const f=fixture(['  X\u00a0X \u200b\tX     X  ']);
 assert.equal(f.find('x').length,4);
 const m=f.find('x x',1);assert.equal(m.length,1);assert.equal(m[0].toString(),'X\u00a0X');
 assert.equal(f.find('x x').length,2);
 assert.equal(f.find('').length,0);
});
test('empty and invisible-only queries do not create empty matches; meaningful joiners are not stripped',()=>{
 const f=fixture(['a\u200db \u200c c']);
 assert.equal(f.find('  ').length,0);
 assert.equal(f.find('\u200b\ufeff').length,0);
 assert.equal(f.find('ab').length,0);
 assert.equal(f.find('a\u200db').length,1);
});
test('gallery filter is in one controls row with sort and count; no duplicate inputs or subtitle clutter',()=>{
 const gallery=html.slice(html.indexOf('<section id="novelView"'),html.indexOf('<section id="novelNotesView"'));
 const row=gallery.slice(gallery.indexOf('<div class="collectionHeading">'),gallery.indexOf('<div id="characterDropZone"'));
 for(const id of ['gallerySort','novelCharacterCount','galleryTagFilter'])assert.match(row,new RegExp('id="'+id+'"'));
 assert.equal((html.match(/id="galleryTagFilter"/g)||[]).length,1);
 assert.match(gallery,/id="novelViewSubtitle" class="hidden"/);
 assert.match(css,/\.qa464-ready #novelView \.novelHeading\{display:block\}/);
 assert.match(css,/#novelView \.novelTitleControl\{min-width:0;width:100%;max-width:100%\}/);
 assert.match(css,/#novelView \.characterTagFilter\{flex:1 1 100%/);
});
test('both delete buttons use exact shared centered geometry instead of font glyphs; accessible labels retained',()=>{
 assert.match(app,/el\('button', 'bookDeleteBtn'\);[\s\S]*?setAttribute\('aria-label', 'Delete book '/);
 assert.match(app,/el\('button', 'characterDeleteBtn'\);[\s\S]*?setAttribute\('aria-label', 'Delete character '/);
 assert.match(css,/\.bookDeleteBtn::before,\.bookDeleteBtn::after,\.characterDeleteBtn::before,\.characterDeleteBtn::after\{\s*content:"";position:absolute;left:50%;top:50%;/);
 assert.match(css,/translate\(-50%,-50%\) rotate\(45deg\)/);
 assert.match(css,/\.bookDeleteBtn::after,\.characterDeleteBtn::after\{transform:translate\(-50%,-50%\) rotate\(-45deg\)\}/);
});

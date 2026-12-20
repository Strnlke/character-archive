"""Build a scoped light palette from the current dark UI rules, retaining the original
cascade, responsive conditions and art surfaces. Run from the app root."""
from pathlib import Path
import re, colorsys

ROOT=Path(__file__).resolve().parents[1]
PREFIX=':where(html[data-cb-theme="light"])'
HEX=re.compile(r'(?<![\w%-])#([a-fA-F0-9]{8}|[a-fA-F0-9]{6}|[a-fA-F0-9]{4}|[a-fA-F0-9]{3})(?![\w-])')
ART=re.compile(r'\.(?:bookCover|bookFront|bookTitle|bookFooter|bookOrnament|bookVariant\w*|bookSpine\w*|bookSeriesLink|bookDelete\w*|shelfPlank|galleryPortrait|gallerySilhouette|silhouette|portrait|treeViewport|treeNode\w*|tree44Group\w*|tree44Mini\w*|treeEdge\w*|tlVisualViewport|cbSignaturePaper|msAdded\w*|msChapterMarker|msInsert\w*|readingWorkspace|readerTextControls|manuscriptText\b|manuscriptChapterTitle|stage-wrap|stage-hint)\b|#cbSignatureCanvas|#msDraftText|\.msDesk(?:\.msFocus)? textarea\b|::highlight|\.design-panel svg')
SOLID=re.compile(r'\.(?:primary|warning|toast|brand-icon|writerAvatar)(?![\w-])|\.dangerButton\b|\.dangerSolid\b|#fit-map\b')
def background(h,s,l):
 # Cooler paper-white for inset fields and background, subtle blue shades for raised controls.
 if l>.62: return None
 if s>.4 and (h<.07 or h>.94): return '#fbe8eb' if l<.35 else '#f6dce2'
 if s>.35 and .07<=h<.17: return '#fff1d9'
 if s>.35 and .2<=h<.44: return '#e5f4eb'
 if l<.10:return '#e5eaf0'
 if l<.15:return '#f1f4f9'
 if l<.20:return '#e8eef5'
 if l<.25:return '#e9eff5'
 if l<.30:return '#e0e9f3'
 if l<.40:return '#d3e1f2'
 if l<.50:return '#c4d8f0'
 return '#bcd2ed'
def ink(h,s,l):
 if l<.37:return None
 if s>.19 and (h<.055 or h>.88):return '#a32e45'
 if s>.22 and .055<=h<.20:return '#80571a'
 if s>.16 and .20<=h<.46:return '#216747'
 if s>.34 and .49<=h<.73 and l<.84:return '#28558b'
 if l>.85:return '#182a40'
 if l>.73:return '#364c63'
 return '#4c5e73'
def border(h,s,l):
 if s>.30 and (h<.055 or h>.91):return '#bd7885'
 if s>.23 and .055<=h<.20:return '#c0a278'
 if s>.20 and .20<=h<.46:return '#84ad96'
 if l>.60:return '#8ba8ca'
 if l>.38:return '#9aafc7'
 return '#b8c6d7'
def convert_color(m,prop):
 v=m.group(1).lower()
 if len(v) in (3,4): v=''.join(c*2 for c in v)
 rgb=tuple(int(v[i:i+2],16)/255 for i in (0,2,4));h,l,s=colorsys.rgb_to_hls(*rgb)
 alpha=v[6:];role='background' if prop.startswith('background') else 'border' if prop.startswith(('border','outline')) or prop in ('stroke','accent-color') else 'ink'
 if alpha and int(alpha,16)<32:return m.group(0)
 hit=(background if role=='background' else border if role=='border' else ink)(h,s,l)
 return (hit+alpha) if hit else m.group(0)
def split_top(s,delim):
 out=[];start=0;quote=None;depth=0;escape=False
 for i,c in enumerate(s):
  if quote:
   if escape:escape=False
   elif c=='\\':escape=True
   elif c==quote:quote=None
   continue
  if c in ('"',"'"):quote=c
  elif c in '([':depth+=1
  elif c in ')]':depth-=1
  elif c==delim and depth==0:out.append(s[start:i]);start=i+1
 out.append(s[start:]);return out
def blocks(s):
 # CSS sources contain no external imports. Scan balanced braces, respecting strings and URL literals.
 n=len(s);start=i=0;quote=None;escape=False;dep=0;begin=0;pre=''
 while i<n:
  c=s[i]
  if quote:
   if escape:escape=False
   elif c=='\\':escape=True
   elif c==quote:quote=None
  elif c in ('"',"'"):quote=c
  elif c=='{':
   if dep==0:pre=s[start:i].strip();begin=i+1
   dep+=1
  elif c=='}':
   dep-=1
   if dep==0:
    yield pre,s[begin:i];start=i+1
  i+=1
 if dep:raise ValueError('Unbalanced CSS')
def color_props(decl,selector):
 art=bool(ART.search(selector)) and '.manuscriptPdfLayout' not in selector
 solid=bool(SOLID.search(selector))
 # Note: keep all color declarations in the mirrored cascade, even those unchanged.
 result=[]
 for item in split_top(decl,';'):
  if ':' not in item:continue
  prop,val=map(str.strip,item.split(':',1))
  if not (prop in ['background','background-color','background-image','color','color-scheme','fill','stroke','accent-color','box-shadow','text-shadow','scrollbar-color','outline','outline-color'] or (prop.startswith('border') and not prop.endswith(('radius','width','style','spacing','collapse')))):continue
  if prop=='color-scheme':val=re.sub(r'\bdark\b','light',val)
  elif not art and not solid and 'url(' not in val:
   if prop not in ('box-shadow','text-shadow','scrollbar-color'):
    val=HEX.sub(lambda m:convert_color(m,prop),val)
    if prop=='color':val=re.sub(r'(?<![\w-])white(?![\w-])','#182a40',val,flags=re.I)
   elif prop=='box-shadow':
    # Less contrast on light chrome, without modifying the art shadows.
    val=HEX.sub(lambda m: '#27364b26' if m.group(1).lower() in ('0008','0009','000a','000b','000c','0006','0005','0003','00000088') else m.group(0),val)
  result.append(prop+':'+val)
 return ';'.join(result)
def generate(s):
 out=[]
 s=re.sub(r'/\*.*?\*/','',s,flags=re.S)
 for sel,decl in blocks(s):
  if sel.startswith(('@media','@supports','@container')):
   inner=generate(decl)
   if inner:out.append(sel+'{\n'+inner+'\n}')
  elif not sel.startswith('@'):
   # one selector per output rule so paper and UI sharing a selector list stay distinct.
   for sub in split_top(sel,','):
    sub=sub.strip()
    if not sub:continue
    data=color_props(decl,sub)
    if not data:continue
    scoped=sub.replace(':root','html[data-cb-theme="light"]',1) if sub.startswith(':root') else (sub.replace('html','html[data-cb-theme="light"]',1) if re.match(r'html\b',sub) else PREFIX+' '+sub)
    out.append(scoped+'{'+data+'}')
 return '\n'.join(out)

html=(ROOT/'index.html').read_text()
files=re.findall(r'<link\b[^>]*?href="([^"?]+\.css)(?:\?[^"]*)?"',html)
files=[f for f in files if f not in ('theme-v47.css','design-v471.css')]
header='/* Generated v4.7 light palette. Dark mode is the unchanged base CSS. Art / reader paper / canvas colors are intentionally preserved. */\n'
app=header+'\n'.join(generate((ROOT/f).read_text()) for f in files)
app+='''\n/* Preserve art and diagram palette while the surrounding chrome changes. */
html[data-cb-theme="light"] .treeViewport{color:#e9eef7}
html[data-cb-theme="light"] .treeViewport .treeNode{color:#e9eef7}
html[data-cb-theme="light"] .treeViewport .tree44GroupHead{color:#e9eef7}
html[data-cb-theme="light"] .bookCover,html[data-cb-theme="light"] .bookCover .bookFront{color:#f4efe5}
html[data-cb-theme="light"] .tlVisualViewport{background:#101923}
html[data-cb-theme="light"] .readingWorkspace{background:#e8e3d8;color:#383e43}
html[data-cb-theme="light"] #msDraftText{background:#f4f0e7;color:#252b30}
html[data-cb-theme="light"] #ms47Panels summary:focus-visible{outline:2px solid #4777bd}
html[data-cb-theme="light"] .ms47Divider:before{background:#a5b5c9}
html[data-cb-theme="light"] .ms47Divider:after{background:#7895b8}
html[data-cb-theme="light"] .primary{background:#3767aa;color:white;border-color:#3767aa}
html[data-cb-theme="light"] .primary:not(:disabled):hover{background:#2f5795}
html[data-cb-theme="light"] .primary:disabled,html[data-cb-theme="light"] .quiet:disabled{opacity:.5}
html[data-cb-theme="light"] ::selection{background:#aacdf5;color:#172e4b}
'''
(ROOT/'theme-v47.css').write_text(app)
maps=header+generate((ROOT/'world-maps.css').read_text())+'''
html[data-cb-theme="light"],html[data-cb-theme="light"] body{background:#f2f5f9;color:#182a40;color-scheme:light}
html[data-cb-theme="light"] .stage-wrap{background:#0c131b}
html[data-cb-theme="light"] .stage-hint{background:#101a27d9;color:#acbfd9}
'''
(ROOT/'map-theme-v47.css').write_text(maps)
print(f'App: {len(app)} bytes across {len(files)} source stylesheets; Maps: {len(maps)} bytes.')

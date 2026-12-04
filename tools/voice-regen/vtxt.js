const fs=require('fs');const R='../basewt/';const s=fs.readFileSync(R+'valley/index.html','utf8');const D=JSON.parse(s.match(/const ATHAR_DATA = (\{.*\});\s*$/m)[1]);
const idx=JSON.parse(fs.readFileSync(R+'valley/audio/index.json','utf8'));
const vN=t=>String(t).replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[!؟?.,،:؛]+/g,' ').replace(/\s+/g,' ').replace(/^ | $/g,'');
const vH=t=>{const n=vN(t);let x=5381;for(let i=0;i<n.length;i++)x=(((x<<5)+x)^n.charCodeAt(i))>>>0;return x.toString(16)};
const out={};for(const id in D.audio){if(id[0]==='_')continue;const e=D.audio[id],v=e.voice||'narrator';const r=idx.e[vH(v+'|'+e.text)];if(r){out[idx.packs[r[0]]+'|'+r[1]]=[e.text,v]}}
fs.writeFileSync('vtxt.json',JSON.stringify(out));console.log(Object.keys(out).length)

const fs=require('fs');const src=fs.readFileSync('/home/claude/athar/next/home/app.js','utf8').split('\n');
const grab=(re)=>src.find(l=>re.test(l));
let code=[grab(/^\s*var NM_W =/),grab(/^\s*var NM_T =/),grab(/^\s*var MQ_ORD =/)].join('\n');
const i0=src.findIndex(l=>/function nmWord\(n\)/.test(l));code+='\n'+src.slice(i0,i0+6).join('\n');
const j0=src.findIndex(l=>/function mqRiyal\(n\)/.test(l));code+='\n'+src.slice(j0,j0+6).join('\n');
code+='\nreturn {nmWord,mqRiyal,MQ_ORD,NM_W,NM_T};';
const L=new Function(code)();
const C=new Set();const add=t=>{if(t)C.add(t)};
for(let n=0;n<=200;n++){add(L.nmWord(n));add(L.nmWord(n)+'؟');add(L.mqRiyal(n));add(L.nmWord(n)+' ريالًا');add(L.nmWord(n)+' ريالات');add(L.nmWord(n)+' هللة');add(L.nmWord(n)+' هللات');add('أين الرقم '+L.nmWord(n));add('الباقي '+L.nmWord(n));add('معك '+L.mqRiyal(n));add('الباقي '+L.mqRiyal(n));add(L.mqRiyal(n)+' فقط');add(L.nmWord(n)+' نجمة');add(L.nmWord(n)+' نجمات');add(L.nmWord(n)+' نجوم')}
for(let h=1;h<=12;h++){add('الساعة '+L.MQ_ORD[h]);add('الساعة '+L.MQ_ORD[h]+' والنصف');add(L.MQ_ORD[h]);add(L.MQ_ORD[h]+' والنصف')}
L.NM_W.concat(L.NM_T).forEach(add);
fs.writeFileSync('cands.json',JSON.stringify([...C]));console.log(C.size);

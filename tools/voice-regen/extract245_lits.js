const fs=require('fs');const lines=fs.readFileSync('/home/claude/athar/next/home/app.js','utf8').split('\n');
const sec=lines.slice(2695,3500).join('\n');
const lit=/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g;let m;const S=new Set();
while((m=lit.exec(sec))){const t=(m[1]!==undefined?m[1]:m[2]);if(/[؀-ۿ]/.test(t)){S.add(t);t.split(/[.!؟?:]+\s*/).forEach(x=>{x=x.trim();if(x)S.add(x)});
 // html-stripped
 const h=t.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();if(h)S.add(h)}}
// arrays of [emoji, name]
const arr=n=>{const l=lines.find(x=>new RegExp('var '+n+' =').test(x));return l};
console.log(arr('MQ_HEAVY').slice(0,200));console.log(arr('MQ_LIGHT').slice(0,200));console.log(arr('MQ_THINGS').slice(0,300));
fs.writeFileSync('lits.json',JSON.stringify([...S]));console.log(S.size);

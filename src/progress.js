import { OPENINGS, maxDepth } from './openings.js';
const KEY='openinglab.progress.v1';
export const emptyProgress=()=>({version:1,sessions:0,records:{}});
export function loadProgress(){
 try{const raw=localStorage.getItem(KEY);return raw?validateProgress(JSON.parse(raw)):emptyProgress();}catch{return emptyProgress();}
}
export function saveProgress(p){try{localStorage.setItem(KEY,JSON.stringify(p));return true;}catch{return false;}}
export const recordKey=(id,side)=>id+':'+side;
export function record(p,id,side){
 return p.records[recordKey(id,side)] ||= {level:1,streak:0,completed:0,attempts:0,correct:0,positions:{}};
}
export function peek(p,id,side){return p.records[recordKey(id,side)]||{level:1,streak:0,completed:0,attempts:0,correct:0,positions:{}};}
export function track(p,id,side,key,good,assisted=false){
 const r=record(p,id,side), pos=r.positions[key]||={attempts:0,correct:0};r.attempts++;pos.attempts++;
 if(good&&!assisted){r.correct++;pos.correct++;}
}
export function targetDepth(o,level){
 const max=maxDepth(o);
 return Math.min(max,level>=4?max:Math.max(4,o.recognition+1)+(level-1)*3);
}
export function finish(p,id,side,adaptive,perfect){
 p.sessions++;
 const r=record(p,id,side);r.completed++;
 if(adaptive){
   r.streak=perfect?r.streak+1:0;
   if(r.streak>=2&&r.level<4){r.level++;r.streak=0;return true;}
 }
 return false;
}
export function accuracy(r){return r.attempts?Math.round(100*r.correct/r.attempts):null;}
export function validateProgress(data){
 if(!data||data.version!==1||typeof data.records!=='object'||data.records===null||Array.isArray(data.records))throw Error('Not an OpeningLab progress backup.');
 const out=emptyProgress();
 const num=(n,max=1e8)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
 out.sessions=num(data.sessions);
 for(const o of OPENINGS)for(const side of ['w','b','both']){
  const k=recordKey(o.id,side), r=data.records[k];if(!r||typeof r!=='object')continue;
  const safe={level:Math.max(1,num(r.level,4)),streak:num(r.streak,2),completed:num(r.completed),attempts:num(r.attempts),correct:Math.min(num(r.correct),num(r.attempts)),positions:{}};
  if(r.positions&&typeof r.positions==='object')for(const [key,v] of Object.entries(r.positions).slice(0,10000)){
    if(key.length>120||!v||typeof v!=='object'||key==='__proto__'||key==='constructor')continue;
    safe.positions[key]={attempts:num(v.attempts),correct:Math.min(num(v.correct),num(v.attempts))};
  }
  out.records[k]=safe;
 }
 return out;
}

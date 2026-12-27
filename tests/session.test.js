// Lightweight DOM simulation to exercise the real session controller without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
class Element {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.className='';this.hidden=false;this.value='';this.disabled=false;this._text='';this.classList={contains:c=>this.className.split(' ').includes(c),add:(...cs)=>{for(const c of cs)if(!this.classList.contains(c))this.className+=' '+c;},remove:(...cs)=>{this.className=this.className.split(' ').filter(c=>!cs.includes(c)).join(' ');},toggle:(c,on)=>{if(on===undefined)on=!this.classList.contains(c);on?this.classList.add(c):this.classList.remove(c);return on;}};}
 append(...es){this.children.push(...es);}
 replaceChildren(...es){this.children=es;this._text='';}
 get lastChild(){return this.children.at(-1);}
 set textContent(v){this._text=String(v);this.children=[];}
 get textContent(){return this._text+this.children.map(e=>e.textContent||'').join(' ');}
 set innerHTML(v){this._html=v;this.children=[];}
 get innerHTML(){return this._html;}
 setAttribute(k,v){this[k]=v;}
 removeAttribute(k){delete this[k];}
 addEventListener(){}
 querySelectorAll(s){const out=[];for(const e of this.children){if(e.tagName===s.toUpperCase()||s[0]==='.'&&e.classList?.contains(s.slice(1)))out.push(e);if(e.querySelectorAll)out.push(...e.querySelectorAll(s));}return out;}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
}
test('session controller: wrong moves, adaptive progression, Black and Both modes, review and storage',async()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'), ids=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
 const $=id=>ids.get(id);for(const [id,values] of [['side-control',['w','b','both']],['library-filter',['all','w','b']]])for(const v of values){const b=new Element('button');b.dataset.value=v;$(id).append(b);}
 const nav=['practice','library','progress'].map(page=>{const e=new Element('a');e.dataset.page=page;return e;});
 const status=new Element();status.append(new Element());const listeners={};
 globalThis.document={getElementById:$,createElement:t=>new Element(t),createElementNS:(_,t)=>new Element(t),querySelector:s=>s==='.local-status'?status:null,querySelectorAll:s=>s==='.nav-link'?nav:[],documentElement:new Element('html'),addEventListener(){},activeElement:new Element()};
 globalThis.window={addEventListener:(name,fn)=>listeners[name]=fn};
 globalThis.location={hash:'#practice'};
 const saved=new Map();globalThis.localStorage={getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)};
 let seq=0;const timers=new Map(),realSet=globalThis.setTimeout,realClear=globalThis.clearTimeout;
 globalThis.setTimeout=(fn)=>{timers.set(++seq,fn);return seq;};globalThis.clearTimeout=i=>timers.delete(i);
 const runTimers=()=>{for(const [id,fn] of [...timers]){timers.delete(id);fn();}};
 const click=s=>$('board').children.find(e=>e.dataset.square===s).onclick();
 const move=(from,to)=>{click(from);click(to);runTimers();};
 try{
  await import('../src/app.js');
  assert.equal($('board').children.length,64);
  move('d2','d4');assert.match($('feedback').textContent,/Recognized alternative/);assert.match($('depth-count').textContent,/^0/);
  $('opponent-select').onchange({target:{value:'main'}});$('start-session').onclick();
  for(let i=0;i<2;i++){move('e2','e4');move('g1','f3');move('f1','c4');assert.match($('feedback').textContent,i===0?/Session complete/:/Level unlocked/);if(i===0)$('start-session').onclick();}
  const p=JSON.parse(saved.get('openinglab.progress.v1'));assert.equal(p.records['italian:w'].level,2);assert.equal(p.sessions,2);
  location.hash='#progress';listeners.hashchange();assert.match($('progress-list').textContent,/Italian Game/);
  location.hash='#library';listeners.hashchange();$('opening-search').value='Caro';$('opening-search').oninput();assert.equal($('library-grid').children.length,1);
  $('library-grid').children[0].children.at(-1).onclick();runTimers();assert.equal($('session-opening').textContent,'Caro-Kann Defense');move('c7','c6');assert.match($('feedback').textContent,/c6 is correct/);
  $('side-control').onclick({target:{dataset:{value:'both'}}});$('start-session').onclick();move('e2','e4');assert.match($('turn-label').innerHTML,/Black to move/);move('c7','c6');
  $('prev-btn').onclick();assert.match($('history-caption').textContent,/Reviewing/);$('last-btn').onclick();$('hint-btn').onclick();assert.equal($('hint-text').hidden,false);$('reveal-btn').onclick();
  assert.equal(JSON.parse(saved.get('openinglab.progress.v1')).records['caro-kann:both'].correct,2);
  const before=saved.get('openinglab.progress.v1');
  $('mode').value='play';$('mode').onchange();
  $('assignment').value='pick';$('assignment').onchange();
  $('opening-select').onchange({target:{value:'italian'}});
  $('bot').value='Advanced';$('start-session').onclick();
  assert.match($('challenge').textContent,/Italian Game as White/);
  move('d2','d4');assert.match($('depth-count').textContent,/^0/);
  move('e2','e4');move('g1','f3');move('f1','c4');
  assert.match($('challenge').textContent,/any legal move/);
  assert.equal($('hint-btn').disabled,true);
  move('a2','a3');assert.match($('depth-count').textContent,/^8 plies/);
  assert.equal(saved.get('openinglab.progress.v1'),before);
  $('opening-select').onchange({target:{value:'caro-kann'}});
  $('start-session').onclick();runTimers();move('c7','c6');
  assert.match($('challenge').textContent,/any legal move/);
 }finally{globalThis.setTimeout=realSet;globalThis.clearTimeout=realClear;}
});

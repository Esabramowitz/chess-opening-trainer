import { botMove, gameResult } from './bot.js';
import { Chess, square, index, color, uci, opposite } from './chess.js';
import { OPENINGS, treeFor, maxDepth, explain } from './openings.js';
import { pieceSVG } from './pieces.js';
import { emptyProgress, loadProgress, saveProgress, peek, record, track, targetDepth, finish, accuracy, validateProgress } from './progress.js';
const $=id=>document.getElementById(id);
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const button=(label,cls,fn)=>{const e=el('button',cls,label);e.onclick=fn;return e;};
const trees=new Map(OPENINGS.map(o=>[o.id,treeFor(o)]));
const known=new Map();
for(const o of OPENINGS)for(const line of o.lines){
 const c=new Chess();
 for(const m of line.moves){const k=c.key();if(!known.has(k))known.set(k,new Map());const options=known.get(k);if(!options.has(m))options.set(m,new Set());options.get(m).add(o.name);if(!c.move(m))throw Error('Invalid opening move: '+o.name+' '+m);}
}
let progress=loadProgress(), opening=OPENINGS[0], config={side:'w',depth:'adaptive',opponent:'mixed',hints:'request'};
let game, node, sessionOpening, sessionConfig, selected=null, legalMoves=[], orientation='w', review=-1, marks=new Set(), arrows=[], hintMoves=[], hintAssisted=false, rightStart=null, dragSource=null, pendingPromotion=null;
let sessionTarget=0, level=1, attempts=0, correct=0, assisted=0, finished=false, pending=false, generation=0, timer=null, explorerToken=0, sound=false, audioCtx=null, libraryFilter='all';
function persist(){const ok=saveProgress(progress);document.querySelector('.local-status').lastChild.textContent=ok?' Saved on this device':' Progress not saved';}
function readSetting(k,defaultVal){try{return localStorage.getItem(k)||defaultVal;}catch{return defaultVal;}}
function writeSetting(k,v){try{localStorage.setItem(k,v);}catch{}}
document.documentElement.dataset.theme=readSetting('openinglab.theme','dark');
sound=readSetting('openinglab.sound','off')==='on';
$('theme-toggle').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;writeSetting('openinglab.theme',t);};
$('sound-btn').classList.toggle('active',sound);
$('sound-btn').onclick=()=>{sound=!sound;writeSetting('openinglab.sound',sound?'on':'off');$('sound-btn').classList.toggle('active',sound);if(sound)playSound(false);};
function playSound(capture){if(!sound)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='triangle';o.frequency.setValueAtTime(capture?220:340,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(90,audioCtx.currentTime+.065);g.gain.setValueAtTime(.05,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.07);o.connect(g).connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.075);}catch{}}
function setSegments(id,v){for(const b of $(id).querySelectorAll('button')){const active=b.dataset.value===v;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));}}
for(const [side,label] of [['w','White openings'],['b','Black defenses']]){
 const group=el('optgroup');group.label=label;
 for(const o of OPENINGS.filter(o=>o.side===side)){const option=el('option','',o.name);option.value=o.id;group.append(option);} $('opening-select').append(group);
}
function updateSetup(){
 const play=$('mode').value==='play';
 $('game-settings').hidden=!play;
 $('drill-settings').hidden=$('drill-progress').hidden=play;
 $('opening-settings').hidden=play && $('assignment').value!=='pick';
 $('start-session').textContent=play?'Start game →':'Start practice →';
 $('opening-select').value=opening.id;setSegments('side-control',config.side);
 $('depth-select').value=config.depth;$('opponent-select').value=config.opponent;$('opponent-select').disabled=config.side==='both';$('hints-select').value=config.hints;
 const summary=$('opening-summary');summary.replaceChildren(el('strong','',opening.eco),el('div','',opening.description));
 const r=peek(progress,opening.id,config.side);$('setup-level').textContent=r.level+' / 4';$('setup-progress').style.width=((r.level-1+(r.level<4?r.streak/2:1))/4*100)+'%';
 $('setup-note').textContent=r.level===4?'Full included theory unlocked.':(2-r.streak)+' more unassisted, error-free adaptive session'+(r.streak===1?'':'s')+' to unlock the next level.';
}
$('mode').onchange=$('assignment').onchange=updateSetup;
$('opening-select').onchange=e=>{opening=OPENINGS.find(o=>o.id===e.target.value);config.side=opening.side;updateSetup();};
$('side-control').onclick=e=>{if(e.target.dataset.value){config.side=e.target.dataset.value;updateSetup();}};
$('depth-select').onchange=e=>{config.depth=e.target.value;updateSetup();};
$('opponent-select').onchange=e=>config.opponent=e.target.value;
$('hints-select').onchange=e=>config.hints=e.target.value;
$('start-session').onclick=()=>startSession();
$('new-session').onclick=()=>startSession();
function feedback(kind,title,body,icon=''){
 const e=$('feedback');e.className='feedback '+kind;e.replaceChildren(el('div','feedback-title',(icon?icon+'  ':'')+title),el('p','',body));
}
let freePlay=false, result=null;
function startSession(){
 const play=$('mode').value==='play';
 freePlay=false;
 result=null;
 if(play){
  if($('assignment').value!=='pick')opening=OPENINGS[Math.floor(Math.random()*OPENINGS.length)];
  config.side=opening.side;
 }
 explorerToken++;$('fetch-explorer').disabled=false;$('explorer-results').replaceChildren();
 generation++;clearTimeout(timer);pending=false;game=new Chess();sessionOpening=opening;sessionConfig={...config,play,bot:$('bot').value};node=trees.get(opening.id);orientation=config.side==='b'?'b':'w';selected=null;legalMoves=[];review=-1;marks.clear();arrows=[];hintMoves=[];hintAssisted=false;attempts=correct=assisted=0;finished=false;
 $('promotion-dialog').hidden=true;pendingPromotion=null;$('hint-text').hidden=true;
 level=config.depth==='adaptive'?peek(progress,opening.id,config.side).level:config.depth==='early'?1:config.depth==='level2'?2:config.depth==='level3'?3:4;
 sessionTarget=play?opening.recognition:targetDepth(opening,level);
 $('session-opening').textContent=opening.name;$('session-level').textContent=config.depth==='full'?'Full theory':'Level '+level;
 $('theory-content').replaceChildren(el('p','',opening.description),el('p','',opening.goals),el('p','',opening.lines.length+' curated lines · up to '+Math.ceil(maxDepth(opening)/2)+' moves. Full theory means the end of the selected included line.'));
 feedback('neutral','Your session is ready',config.side==='b'?'The computer begins as White. Watch its move and find your theoretical response.':'Find the first move for '+opening.name+'. You can request a hint if needed.','◈');
 if(play){
  $('session-level').textContent=sessionConfig.bot+' bot';
  feedback('neutral','Play the '+opening.name,'Find the defining moves, then play on freely.');
 }
 updateSetup();render();maybeComputer();
}
function isUserTurn(){return sessionConfig.side==='both'||game.turn===sessionConfig.side;}
function canMove(){return !finished&&!pending&&review===-1&&isUserTurn();}
function viewGame(){return review===-1?game:new Chess(review===0?game.history[0]?.before:game.history[review-1]?.after);}
function viewPly(){return review===-1?game.history.length:review;}
const pieceName={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function renderBoard(){
 const c=viewGame(), board=$('board'), last=game.history[viewPly()-1], checkKing=c.inCheck()?c.board.indexOf(c.turn==='w'?'K':'k'):-1;
 board.replaceChildren();
 for(let display=0;display<64;display++){
  const s=orientation==='w'?display:63-display,r=display>>3,col=display%8,p=c.board[s], coord=square(s);
  const b=el('button','sq'+((r+col)%2?' dark':''));b.dataset.square=coord;b.setAttribute('role','gridcell');b.setAttribute('aria-label',coord+(p?' '+(color(p)==='w'?'White':'Black')+' '+pieceName[p.toLowerCase()]:' empty'));b.tabIndex=0;
  if(last&&(s===last.from||s===last.to))b.classList.add('last');
  if(s===checkKing)b.classList.add('check');
  if(review===-1){
   if(s===selected)b.classList.add('selected');
   if(legalMoves.some(m=>m.to===s)){b.classList.add('legal');if(p||legalMoves.some(m=>m.to===s&&m.captured))b.classList.add('capture');}
   if(marks.has(s))b.classList.add('marked');
   if(hintMoves.some(m=>m.from===s||m.to===s))b.classList.add('hint');
  }
  if(col===0)b.append(el('span','rank',coord[1]));
  if(r===7)b.append(el('span','file',coord[0]));
  if(p){const pe=el('span','piece');pe.innerHTML=pieceSVG(p);pe.draggable=canMove()&&color(p)===game.turn;b.append(pe);if(pe.draggable){pe.addEventListener('dragstart',e=>{dragSource=s;selected=s;legalMoves=game.legal(s);e.dataTransfer.setData('text/plain',coord);e.dataTransfer.effectAllowed='move';highlightLegal();});pe.addEventListener('dragend',()=>{dragSource=null;});}}
  b.onclick=()=>handleSquare(s);
  b.ondragover=e=>{if(canMove())e.preventDefault();};
  b.ondrop=e=>{e.preventDefault();if(canMove()&&dragSource!==null){const from=dragSource;dragSource=null;attemptMove(from,s);}};
  b.oncontextmenu=e=>e.preventDefault();
  b.onpointerdown=e=>{if(e.button===2){rightStart=s;if(b.hasPointerCapture?.(e.pointerId))b.releasePointerCapture(e.pointerId);}};
  b.onpointerup=e=>{if(e.button===2&&rightStart!==null){e.preventDefault();if(review!==-1){rightStart=null;return;}if(rightStart===s){marks.has(s)?marks.delete(s):marks.add(s);}else{const i=arrows.findIndex(a=>a.from===rightStart&&a.to===s);i===-1?arrows.push({from:rightStart,to:s}):arrows.splice(i,1);}rightStart=null;renderBoard();}};
  board.append(b);
 }
 renderArrows();
 const top=opposite(orientation),bottom=orientation;
 for(const [where,side] of [['top',top],['bottom',bottom]]){
  $(where+'-name').textContent=sessionConfig.side==='both'?'You':sessionConfig.side===side?'You':sessionConfig.play?sessionConfig.bot+' bot':'Computer';
  $(where+'-side').textContent=side==='w'?'White':'Black';$(where+'-piece').classList.toggle('white',side==='w');
 }
 $('turn-label').innerHTML='<span class="'+(c.turn==='b'?'black':'')+'"></span> '+(c.turn==='w'?'White':'Black')+(finished&&review===-1?' · complete':' to move');
}
function highlightLegal(){for(const b of $('board').children){const s=index(b.dataset.square);b.classList.toggle('selected',s===selected);b.classList.toggle('legal',legalMoves.some(m=>m.to===s));b.classList.toggle('capture',legalMoves.some(m=>m.to===s&&m.captured));}}
function renderArrows(){
 const svg=$('arrow-layer');svg.replaceChildren();
 if(review!==-1)return;
 const location=s=>{const d=orientation==='w'?s:63-s;return [d%8+.5,(d>>3)+.5];};
 for(const [a,col] of [...arrows.map(a=>[a,'#e4a04a']),...hintMoves.map(a=>[a,'#cf8727'])]){
  const [x,y]=location(a.from),[tx,ty]=location(a.to),dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy);if(!len)continue;const ux=dx/len,uy=dy/len;
  const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');g.setAttribute('opacity','.83');
  const l=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1:x,y1:y,x2:tx-ux*.26,y2:ty-uy*.26,stroke:col,'stroke-width':.16,'stroke-linecap':'round'}))l.setAttribute(k,v);
  const p=document.createElementNS(ns,'polygon');p.setAttribute('points',[[tx,ty],[tx-ux*.39-uy*.24,ty-uy*.39+ux*.24],[tx-ux*.39+uy*.24,ty-uy*.39-ux*.24]].map(a=>a.join(',')).join(' '));p.setAttribute('fill',col);g.append(l,p);svg.append(g);
 }
}
function renderHistory(){
 const list=$('move-list');list.replaceChildren();
 if(!game.history.length)list.append(el('div','empty-text','Moves will appear here.'));
 for(let i=0;i<game.history.length;i+=2){
  const row=el('div','move-row');row.append(el('span','',String(i/2+1)+'.'));
  for(let j=i;j<i+2;j++){const m=game.history[j];if(m){const b=button(m.san,viewPly()===j+1?'active':'',()=>goReview(j+1));row.append(b);}else row.append(el('span'));}list.append(row);
 }
 if(review===-1)list.scrollTop=list.scrollHeight;
 $('history-caption').textContent=review===-1?(game.history.length?'Live position':'Starting position'):'Reviewing '+(review===0?'start':'ply '+review);
 const ply=viewPly();$('first-btn').disabled=$('prev-btn').disabled=ply===0;$('next-btn').disabled=$('last-btn').disabled=ply===game.history.length;
}
function render(){
 renderBoard();renderHistory();
 const ply=game.history.length, names=[...node.names];$('variation').textContent=finished?'Theory complete':names.length===1?names[0]:ply>=sessionOpening.recognition?(names.length===2?names.join(' / '):names.length+' possible variations'):'Recognize the opening';$('variation').title=names.join(' · ');
 $('depth-count').textContent=ply+' / '+Math.max(ply,sessionTarget)+' plies';$('session-bar').style.width=(finished?100:Math.min(100,ply/sessionTarget*100))+'%';$('accuracy-label').textContent=attempts?Math.round(correct/attempts*100)+'% accuracy':'— accuracy';
 $('challenge').hidden=!sessionConfig.play;
 if(sessionConfig.play){
  const goal='Play the '+sessionOpening.name+' as '+(sessionConfig.side==='w'?'White':'Black');
  $('challenge').textContent=result || (freePlay?'Opening complete · '+(isUserTurn()?'Your turn — play any legal move.':'Bot thinking…'):goal);
  $('variation').textContent=result || (freePlay?'Open play':goal);
  if(freePlay)$('depth-count').textContent=ply+' plies';
 }
 $('hint-btn').disabled=$('reveal-btn').disabled=freePlay||!canMove()||sessionConfig.hints==='none';
 if(!freePlay&&canMove()&&sessionConfig.hints==='always'&&!hintMoves.length){showHint(false);renderBoard();}
}
function goReview(ply){if(!game)return;explorerToken++;$('explorer-results').replaceChildren();$('fetch-explorer').disabled=false;review=ply===game.history.length?-1:Math.max(0,ply);selected=null;legalMoves=[];render();}
$('first-btn').onclick=()=>goReview(0);$('prev-btn').onclick=()=>goReview(viewPly()-1);$('next-btn').onclick=()=>goReview(viewPly()+1);$('last-btn').onclick=()=>goReview(game.history.length);
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)||!game||$('practice-page').hidden)return;if(e.key==='ArrowLeft'){e.preventDefault();goReview(Math.max(0,viewPly()-1));}if(e.key==='ArrowRight'){e.preventDefault();goReview(Math.min(game.history.length,viewPly()+1));}});
$('flip-btn').onclick=()=>{orientation=opposite(orientation);renderBoard();};$('clear-arrows').onclick=()=>{marks.clear();arrows=[];renderBoard();};
function handleSquare(s){
 if(!canMove())return;const p=game.board[s];
 if(selected!==null&&legalMoves.some(m=>m.to===s)){attemptMove(selected,s);return;}
 if(p&&color(p)===game.turn){selected=selected===s?null:s;legalMoves=selected===null?[]:game.legal(selected);}
 else{selected=null;legalMoves=[];}
 renderBoard();
}
function attemptMove(from,to,promo){
 const matches=game.legal(from).filter(m=>m.to===to);
 if(!matches.length){selected=null;legalMoves=[];renderBoard();return;}
 if(matches.length>1&&!promo){
  pendingPromotion={from,to};$('promotion-dialog').hidden=false;const e=$('promotion-options');e.replaceChildren();
  for(const m of matches){const b=button('', '',()=>{$('promotion-dialog').hidden=true;pendingPromotion=null;attemptMove(from,to,m.promotion);});b.innerHTML=pieceSVG(game.turn==='w'?m.promotion.toUpperCase():m.promotion);b.setAttribute('aria-label','Promote to '+pieceName[m.promotion]);e.append(b);}return;
 }
 const m=matches.find(m=>(m.promotion||'')===(promo||''));if(m)userMove(uci(m));
}
$('cancel-promotion').onclick=()=>{$('promotion-dialog').hidden=true;pendingPromotion=null;};
function options(){return game.legal().filter(m=>node.children.has(uci(m)));}
function sanOptions(){return options().map(m=>game.san(m));}
function userMove(id){
 if(!canMove())return;
 const m=game.legal().find(m=>uci(m)===id);if(!m)return;
 if(freePlay){advance(id);afterMove();return;}
 const k=game.key(), allowed=node.children.has(id),san=game.san(m);
 attempts++;if(!sessionConfig.play){track(progress,sessionOpening.id,sessionConfig.side,k,allowed,hintAssisted);persist();updateSetup();}
 selected=null;legalMoves=[];
 if(!allowed){
  const alternatives=known.get(k)?.get(id);
  const title=alternatives?'Recognized alternative':'Outside this opening’s theory';
  const body=alternatives?san+' is included in '+[...alternatives].join(', ')+'. For '+sessionOpening.name+', try a different move or use Hint.':san+' is legal, but not part of the selected repertoire. It may be playable; this trainer does not engine-grade it. Try again.';
  feedback('warning',title,body,'!');render();return;
 }
 if(hintAssisted)assisted++;else correct++;
 const played=advance(id);
 feedback('success',played.san+' is correct!',explain(played)+(hintAssisted?' (Assisted)':''),'✓');
 hintAssisted=false;afterMove();
}
function advance(id){
 const played=game.move(id);if(!played)throw Error('Illegal theory move '+id);
 if(!freePlay)node=node.children.get(id);
 selected=null;legalMoves=[];marks.clear();arrows=[];hintMoves=[];$('hint-text').hidden=true;explorerToken++;$('explorer-results').replaceChildren();$('fetch-explorer').disabled=false;
 playSound(!!played.captured);return played;
}
function shouldFinish(){return node.children.size===0||game.history.length>=sessionTarget;}
function afterMove(){
 if(sessionConfig.play){
  if(!freePlay && shouldFinish()){
   freePlay=true;
   feedback('success',sessionOpening.name+' complete!','Play on freely. Opening hints and scoring have ended.');
  }
  result=gameResult(game);
  if(result){
   finished=true;
   feedback('neutral',result,'Start a new game or review the moves.');
  }
 }else if(shouldFinish()){complete();return;}
 render();maybeComputer();
}
function chooseComputer(){
 if(freePlay)return botMove(game,sessionConfig.bot);
 const opts=[...node.children.keys()];if(opts.length===1 || (!sessionConfig.play && sessionConfig.opponent==='main'))return opts[0];
 if(!sessionConfig.play && sessionConfig.opponent==='weak'){
  // Estimate weakness at each resulting user position; prefer unpracticed or low-accuracy positions.
  const r=peek(progress,sessionOpening.id,sessionConfig.side);
  const weights=opts.map(id=>{const c=game.clone();c.move(id);const stat=r.positions[c.key()];return stat?.attempts?1+4*(1-stat.correct/stat.attempts):5;});
  let roll=Math.random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<opts.length;i++){roll-=weights[i];if(roll<=0)return opts[i];}
 }
 return opts[Math.floor(Math.random()*opts.length)];
}
function maybeComputer(){
 if(finished||isUserTurn())return;pending=true;render();const token=generation;
 timer=setTimeout(()=>{if(token!==generation||finished)return;pending=false;const id=chooseComputer();const m=advance(id);
  if(freePlay){
   feedback('neutral','Bot played '+m.san,'Opening complete. Choose any legal move.');
   afterMove();return;
  }
  const names=[...node.names];
  const line=names.length===1?' · '+names[0]:'';
  // Preserve the confirmation for the user’s previous move.
  if($('feedback').classList.contains('success'))$('feedback').append(el('p','', 'Computer: '+m.san+line+'. '+explain(m)));
  else feedback('neutral','Computer played '+m.san,line?line.slice(3)+'. '+explain(m):explain(m),'→');
  afterMove();
 },460);
}
function showHint(mark=true){
 if(!canMove()||sessionConfig.hints==='none')return;
 if(mark||sessionConfig.hints==='always')hintAssisted=true;
 hintMoves=options().slice(0,1);
 const m=hintMoves[0];if(m){$('hint-text').hidden=false;$('hint-text').textContent='Look at your '+pieceName[m.piece.toLowerCase()]+' on '+square(m.from)+'. '+explain({...m,uci:uci(m)});}
 renderBoard();
}
$('hint-btn').onclick=()=>showHint(true);
$('reveal-btn').onclick=()=>{if(!canMove()||sessionConfig.hints==='none')return;hintAssisted=true;const m=options()[0];if(m)userMove(uci(m));};
function complete(){
 if(finished)return;finished=true;pending=false;const perfect=attempts>0&&attempts===correct&&assisted===0;
 const unlocked=finish(progress,sessionOpening.id,sessionConfig.side,sessionConfig.depth==='adaptive',perfect);persist();updateSetup();render();
 const last=game.history.at(-1),names=[...node.names];$('variation').textContent=names.length===1?names[0]:'Theory checkpoint complete';
 feedback('success',unlocked?'Level unlocked!':'Session complete', (last?'Final move: '+last.san+'. ':'')+(node.children.size?'You reached this training checkpoint.':'You reached the end of the included opening line.')+' '+(attempts?Math.round(correct/attempts*100)+'% unassisted accuracy.':'')+(unlocked?' Next adaptive session will go deeper.':''),'✓');
 const actions=el('div','complete-actions');actions.append(button('Practice again','button primary',startSession),button('View progress','button secondary',()=>{location.hash='progress';}));$('feedback').append(actions);
}
$('fetch-explorer').onclick=async()=>{
 const token=++explorerToken, result=$('explorer-results'), fen=viewGame().fen();$('fetch-explorer').disabled=true;result.textContent='Loading master-game data…';
 try{
  const url='https://explorer.lichess.ovh/masters?fen='+encodeURIComponent(fen)+'&moves=8&topGames=0';
  const res=await fetch(url,{signal:AbortSignal.timeout(9000),headers:{Accept:'application/json'}});
  if(!res.ok)throw Error('HTTP '+res.status);const data=await res.json();if(token!==explorerToken)return;
  const total=(data.white||0)+(data.draws||0)+(data.black||0);result.replaceChildren(el('p','small muted',total.toLocaleString()+' master games at this position.'));
  for(const m of data.moves||[]){const n=(m.white||0)+(m.draws||0)+(m.black||0);const row=el('div','explorer-row');row.append(el('strong','',m.san),el('span','',total?Math.round(n/total*100)+'% · '+n.toLocaleString():'0 games'));result.append(row);}
  if(!data.moves?.length)result.append(el('p','small muted','No moves returned for this position.'));
 }catch(e){if(token===explorerToken)result.textContent='Live data unavailable. Practice works without it.';}finally{if(token===explorerToken)$('fetch-explorer').disabled=false;}
};
function train(o){$('mode').value='practice';opening=o;config.side=o.side;updateSetup();location.hash='practice';startSession();}
function renderLibrary(){
 const q=$('opening-search').value.toLowerCase().trim(),grid=$('library-grid');grid.replaceChildren();
 const subset=OPENINGS.filter(o=>(libraryFilter==='all'||o.side===libraryFilter)&&(o.name+' '+o.eco+' '+o.lines.map(l=>l.name).join(' ')).toLowerCase().includes(q));
 for(const o of subset){
  const card=el('article','opening-card panel'),top=el('div','card-top');top.append(el('span','side-pill',o.side==='w'?'White':'Black'),el('span','eco',o.eco));card.append(top,el('h2','',o.name),el('p','',o.description));
  const det=el('details'),summ=el('summary','',o.lines.length+' included variations');const ul=el('ul');for(const l of o.lines)ul.append(el('li','',l.name));det.append(summ,ul);card.append(det);
  const r=peek(progress,o.id,o.side);const st=el('div','card-stats');st.append(el('span','', 'Level '+r.level+' / 4'),el('span','',r.attempts?accuracy(r)+'% accuracy':'Not practiced'));card.append(st,button('Practice opening →','button primary',()=>train(o)));grid.append(card);
 }
 if(!subset.length)grid.append(el('p','muted','No openings match your search.'));
}
$('opening-search').oninput=renderLibrary;$('library-filter').onclick=e=>{if(e.target.dataset.value){libraryFilter=e.target.dataset.value;setSegments('library-filter',libraryFilter);renderLibrary();}};
function renderProgress(){
 const rs=Object.values(progress.records),attempts=rs.reduce((s,r)=>s+r.attempts,0),correct=rs.reduce((s,r)=>s+r.correct,0),started=OPENINGS.filter(o=>['w','b','both'].some(s=>peek(progress,o.id,s).attempts)).length;
 $('stats-grid').replaceChildren();
 for(const [label,value] of [['Openings started',started+' / '+OPENINGS.length],['Moves attempted',attempts],['Unassisted accuracy',attempts?Math.round(correct/attempts*100)+'%':'—'],['Sessions completed',progress.sessions]]){const st=el('div','stat panel');st.append(el('p','',label),el('strong','',value));$('stats-grid').append(st);}
 const list=$('progress-list');list.replaceChildren();
 for(const o of OPENINGS){
  const row=el('div','progress-row');row.append(el('strong','',o.name));
  for(const [side,name] of [['w','White'],['b','Black'],['both','Both']]){
   const r=peek(progress,o.id,side),cell=el('div','progress-cell'),heading=el('div');heading.append(el('span','',name),el('span','',r.attempts?'L'+r.level+' · '+accuracy(r)+'%':'—'));
   const bar=el('div','progress-track'),fill=el('div');fill.style.width=r.attempts?((r.level-1+(r.level<4?r.streak/2:1))/4*100)+'%':'0%';bar.append(fill);cell.append(heading,bar,el('small','',r.attempts?r.completed+' completed · '+r.attempts+' moves':'Not practiced'));row.append(cell);
  }list.append(row);
 }
}
$('export-btn').onclick=()=>{const blob=new Blob([JSON.stringify(progress,null,2)],{type:'application/json'}),a=el('a');a.href=URL.createObjectURL(blob);a.download='openinglab-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
$('import-btn').onclick=()=>$('import-file').click();
$('import-file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5e6)throw Error('Backup is too large.');const p=validateProgress(JSON.parse(await file.text()));if(!confirm('Replace current progress with this backup?'))return;progress=p;persist();updateSetup();renderProgress();$('storage-message').textContent='Progress imported.';}catch(err){$('storage-message').textContent=err.message;}finally{e.target.value='';}};
$('reset-progress').onclick=()=>{if(confirm('Clear all saved training progress? This cannot be undone without a backup.')){progress=emptyProgress();persist();updateSetup();renderProgress();$('storage-message').textContent='Progress cleared.';}};
function route(){const page=['practice','library','progress'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';for(const p of ['practice','library','progress'])$(p+'-page').hidden=p!==page;for(const a of document.querySelectorAll('.nav-link')){a.classList.toggle('active',a.dataset.page===page);if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}if(page==='library')renderLibrary();if(page==='progress')renderProgress();}
window.addEventListener('hashchange',route);
startSession();route();

import { color, uci } from './chess.js';

const values = {p:100,n:320,b:330,r:500,q:900,k:0};
function evaluate(game, side) {
 let score=0;
 game.board.forEach((piece,i)=>{
  if(!piece)return;
  const type=piece.toLowerCase(), row=i>>3;
  const center=7-Math.abs(i%8-3.5)-Math.abs(row-3.5);
  const bonus=type==='p' ? (color(piece)==='w'?6-row:row-1)*6+center*2 :
    type==='k' ? -center*4 : center*4;
  score+=(color(piece)===side?1:-1)*(values[type]+bonus);
 });
 return score;
}

export function botMove(game,level) {
 const moves=game.legal();
 if(!moves.length)return null;
 if(level==='Beginner')return uci(moves[Math.floor(Math.random()*moves.length)]);
 let best=-Infinity, choice;
 for(const move of moves){
  const next=game.clone();
  next.apply(move);
  const replies=next.legal();
  if(!replies.length && next.inCheck())return uci(move);
  let score=0;
  if(replies.length && level==='Advanced'){
   score=Infinity;
   for(const reply of replies){
    const position=next.clone();
    position.apply(reply);
    score=Math.min(score,evaluate(position,game.turn));
    if(score+4<best)break;
   }
  }else if(replies.length)score=evaluate(next,game.turn);
  score+=Math.random()*4;
  if(score>best){best=score;choice=move;}
 }
 return uci(choice);
}

export function gameResult(game){
 if(!game.legal().length)return game.inCheck()?
  'Checkmate ? '+(game.turn==='w'?'Black':'White')+' wins':'Draw ? stalemate';
 if(game.half>=100)return 'Draw ? fifty-move rule';
 const pieces=game.board.map((p,i)=>({type:p?.toLowerCase(),i})).filter(p=>p.type && p.type!=='k');
 const shades=new Set(pieces.map(({i})=>((i>>3)+i)%2));
 if(!pieces.length || (pieces.length===1 && pieces[0].type==='n') ||
    (pieces.every(p=>p.type==='b') && shades.size===1))return 'Draw ? insufficient material';
 const key=game.key();
 if(game.history.filter(m=>m.before.split(' ').slice(0,4).join(' ')===key).length>=2)
  return 'Draw ? threefold repetition';
 return null;
}

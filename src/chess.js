// Dependency-free chess rules. Squares are indexed from a8 to h1.
export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const FILES = 'abcdefgh';
export const square = i => FILES[i % 8] + (8 - Math.floor(i / 8));
export const index = s => typeof s === 'number' ? s : /^[a-h][1-8]$/.test(s || '') ? (8 - Number(s[1])) * 8 + FILES.indexOf(s[0]) : -1;
export const opposite = c => c === 'w' ? 'b' : 'w';
export const color = p => p ? p === p.toUpperCase() ? 'w' : 'b' : null;
export const uci = m => square(m.from) + square(m.to) + (m.promotion || '');
const at = (r,c) => r>=0 && r<8 && c>=0 && c<8 ? r*8+c : -1;
const knights = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const diag = [[-1,-1],[-1,1],[1,-1],[1,1]], orth = [[-1,0],[1,0],[0,-1],[0,1]];
const kings=[...diag,...orth];

export class Chess {
  constructor(fen=START_FEN) {
    const [placement,turn,rights,ep,half,full] = fen.split(' ');
    this.board = placement.replace(/\//g,'').split('').flatMap(c=>/^[1-8]$/.test(c)?Array(Number(c)).fill(null):[c]);
    if(this.board.length!==64) throw Error('Invalid FEN');
    this.turn=turn; this.rights=rights==='-'?'':rights; this.ep=ep==='-'?-1:index(ep);
    this.half=Number(half)||0;this.full=Number(full)||1;this.history=[];
  }
  get(s) {return this.board[index(s)];}
  fen() {
    const rows=Array.from({length:8},(_,r)=>this.board.slice(r*8,r*8+8).map(p=>p||'1').join('').replace(/1+/g,s=>s.length));
    return rows.join('/')+' '+this.turn+' '+(this.rights||'-')+' '+(this.ep<0?'-':square(this.ep))+' '+this.half+' '+this.full;
  }
  key(){return this.fen().split(' ').slice(0,4).join(' ');}
  clone(){return new Chess(this.fen());}
  attacked(target,by) {
    if(target<0) return false;
    const r=target>>3,c=target%8, piece = x=>by==='w'?x.toUpperCase():x;
    for(const dc of [-1,1]) if(this.board[at(r+(by==='w'?1:-1),c+dc)]===piece('p'))return true;
    for(const [dr,dc] of knights)if(this.board[at(r+dr,c+dc)]===piece('n'))return true;
    for(const [dr,dc] of kings)if(this.board[at(r+dr,c+dc)]===piece('k'))return true;
    for(const [dirs,type] of [[diag,'b'],[orth,'r']])for(const [dr,dc] of dirs){
      for(let i=1;i<8;i++){const s=at(r+dr*i,c+dc*i);if(s<0)break;const p=this.board[s];if(!p)continue;if(p===piece(type)||p===piece('q'))return true;break;}
    }
    return false;
  }
  inCheck(side=this.turn){return this.attacked(this.board.indexOf(side==='w'?'K':'k'),opposite(side));}
  pseudo(fromFilter=null) {
    const side=this.turn,out=[], b=this.board, enemy=opposite(side);
    for(let from=0;from<64;from++){
      const p=b[from];if(!p||color(p)!==side||(fromFilter!==null&&from!==fromFilter))continue;
      const r=from>>3,c=from%8,t=p.toLowerCase();
      const add=(to,flag='')=>{if(to<0||color(b[to])===side||b[to]?.toLowerCase()==='k')return;
        if(t==='p'&&((to>>3)===0||(to>>3)===7)){for(const promotion of ['q','r','b','n'])out.push({from,to,piece:p,captured:b[to],promotion,flag});}
        else out.push({from,to,piece:p,captured:flag==='ep'?(side==='w'?'p':'P'):b[to],flag});
      };
      if(t==='p'){
        const dr=side==='w'?-1:1,one=at(r+dr,c),two=at(r+2*dr,c);
        if(one>=0&&!b[one]){add(one);if(r===(side==='w'?6:1)&&!b[two])add(two,'double');}
        for(const dc of [-1,1]){const to=at(r+dr,c+dc);if(to>=0&&color(b[to])===enemy)add(to);else if(to>=0&&to===this.ep&&b[at(r,c+dc)]===(side==='w'?'p':'P'))add(to,'ep');}
      }else if(t==='n'||t==='k'){
        for(const [dr,dc] of t==='n'?knights:kings)add(at(r+dr,c+dc));
        if(t==='k'&&from===(side==='w'?60:4)&&!this.inCheck(side)){
          for(const [right,step,rook,empty] of [[side==='w'?'K':'k',1,from+3,[1,2]],[side==='w'?'Q':'q',-1,from-4,[-1,-2,-3]]]){
            if(this.rights.includes(right)&&b[rook]===(side==='w'?'R':'r')&&empty.every(d=>!b[from+d])&&!this.attacked(from+step,enemy)&&!this.attacked(from+2*step,enemy))add(from+2*step,step===1?'castleK':'castleQ');
          }
        }
      }else{
        const dirs=t==='b'?diag:t==='r'?orth:kings;
        for(const [dr,dc] of dirs)for(let i=1;i<8;i++){const to=at(r+dr*i,c+dc*i);if(to<0)break;add(to);if(b[to])break;}
      }
    }
    return out;
  }
  apply(m) {
    const b=this.board,side=this.turn;
    b[m.from]=null;b[m.to]=m.promotion?(side==='w'?m.promotion.toUpperCase():m.promotion):m.piece;
    if(m.flag==='ep')b[m.to+(side==='w'?8:-8)]=null;
    if(m.flag==='castleK'){b[m.from+1]=b[m.from+3];b[m.from+3]=null;}
    if(m.flag==='castleQ'){b[m.from-1]=b[m.from-4];b[m.from-4]=null;}
    const strip = s => {this.rights=this.rights.split('').filter(c=>!s.includes(c)).join('');};
    if(m.piece==='K')strip('KQ');if(m.piece==='k')strip('kq');
    for(const [sq,right] of [[0,'q'],[7,'k'],[56,'Q'],[63,'K']])if(m.from===sq||m.to===sq)strip(right);
    this.ep=m.flag==='double'?(m.from+m.to)/2:-1;
    this.half=m.piece.toLowerCase()==='p'||m.captured?0:this.half+1;
    if(side==='b')this.full++;this.turn=opposite(side);
  }
  legal(from=null){
    return this.pseudo(from===null?null:index(from)).filter(m=>{const c=this.clone();c.apply(m);return !c.inCheck(this.turn);});
  }
  san(m,legal=this.legal()){
    let s='';
    if(m.flag==='castleK')s='O-O';else if(m.flag==='castleQ')s='O-O-O';
    else {
      const t=m.piece.toUpperCase(),capture=!!m.captured;
      if(t==='P'){if(capture)s+=square(m.from)[0];}
      else{ s+=t;const same=legal.filter(x=>x.from!==m.from&&x.to===m.to&&x.piece===m.piece);
        if(same.length)s+=same.every(x=>x.from%8!==m.from%8)?square(m.from)[0]:same.every(x=>(x.from>>3)!==(m.from>>3))?square(m.from)[1]:square(m.from);
      }
      if(capture)s+='x';s+=square(m.to);if(m.promotion)s+='='+m.promotion.toUpperCase();
    }
    const c=this.clone();c.apply(m);if(c.inCheck())s+=c.legal().length?'+':'#';
    return s;
  }
  move(input){
    const moves=this.legal(), id=typeof input==='string'?input: square(index(input.from))+square(index(input.to))+(input.promotion||'');
    const m=moves.find(x=>uci(x)===id)||moves.find(x=>this.san(x,moves)===id);
    if(!m)return null;
    const san=this.san(m,moves),before=this.fen();this.apply(m);
    const rec={...m,uci:uci(m),san,before,after:this.fen()};this.history.push(rec);return rec;
  }
  undo(){const m=this.history.pop();if(!m)return null;const prev=new Chess(m.before);for(const k of ['board','turn','rights','ep','half','full'])this[k]=prev[k];return m;}
}

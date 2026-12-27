import test from 'node:test';
import assert from 'node:assert/strict';
import { Chess, START_FEN, uci } from '../src/chess.js';
import { OPENINGS, treeFor, nodeAt } from '../src/openings.js';
import { emptyProgress, track, peek, finish, validateProgress, targetDepth } from '../src/progress.js';
function perft(c,d){if(d===0)return 1;let n=0;for(const m of c.legal()){const next=c.clone();next.apply(m);n+=perft(next,d-1);}return n;}
test('starting position perft (standard node counts)',()=>{const c=new Chess();assert.equal(perft(c,1),20);assert.equal(perft(c,2),400);assert.equal(perft(c,3),8902);});
test('special moves and pins perft (Kiwipete)',()=>{const c=new Chess('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');assert.equal(perft(c,1),48);assert.equal(perft(c,2),2039);});
test('all opening lines are legal and reachable in tree',()=>{for(const o of OPENINGS){const t=treeFor(o);for(const l of o.lines){const c=new Chess();for(const m of l.moves)assert.ok(c.move(m),o.name+': '+m+' '+c.fen());assert.equal(nodeAt(t,l.moves).terminal,true);}}});
test('castling and undo',()=>{const c=new Chess('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');const initial=c.fen();assert.equal(c.move('e1g1').san,'O-O');assert.equal(c.get('f1'),'R');assert.equal(c.get('g1'),'K');assert.equal(c.rights,'kq');c.undo();assert.equal(c.fen(),initial);});
test('cannot castle through check',()=>{const c=new Chess('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq - 0 1');assert.equal(c.move('e1g1'),null);});
test('en passant',()=>{const c=new Chess();for(const m of ['e2e4','a7a6','e4e5','d7d5'])assert.ok(c.move(m));assert.equal(c.move('e5d6').san,'exd6');assert.equal(c.get('d5'),null);c.undo();assert.equal(c.get('d5'),'p');});
test('promotion',()=>{const c=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');assert.equal(c.legal('a7').length,4);assert.equal(c.move('a7a8n').san,'a8=N');assert.equal(c.get('a8'),'N');});
test('checkmate SAN and no legal replies',()=>{const c=new Chess();for(const m of ['f2f3','e7e5','g2g4'])c.move(m);assert.equal(c.move('d8h4').san,'Qh4#');assert.equal(c.legal().length,0);assert.equal(c.inCheck(),true);});
test('invalid moves leave board unchanged',()=>{const c=new Chess();assert.equal(c.move('e2e5'),null);assert.equal(c.fen(),START_FEN);});
test('two perfect adaptive sessions unlock depth; assistance does not count as correct',()=>{const p=emptyProgress();track(p,'italian','w','position',true,true);assert.equal(peek(p,'italian','w').correct,0);track(p,'italian','w','position',true);assert.equal(peek(p,'italian','w').correct,1);assert.equal(finish(p,'italian','w',true,true),false);assert.equal(finish(p,'italian','w',true,true),true);assert.equal(peek(p,'italian','w').level,2);assert.equal(peek(p,'italian','b').level,1);assert.deepEqual(validateProgress(p),p);assert.ok(targetDepth(OPENINGS[0],2)>targetDepth(OPENINGS[0],1));});

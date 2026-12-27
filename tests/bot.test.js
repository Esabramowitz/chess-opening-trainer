import test from 'node:test';
import assert from 'node:assert/strict';
import {Chess,uci} from '../src/chess.js';
import {botMove,gameResult} from '../src/bot.js';

test('bots choose legal moves without changing the board',()=>{
 const game=new Chess(), start=game.fen();
 for(const level of ['Beginner','Intermediate','Advanced']){
  assert.ok(game.legal().map(uci).includes(botMove(game,level)));
  assert.equal(game.fen(),start);
 }
});
test('advanced bot takes mate and stops',()=>{
 const game=new Chess();
 for(const move of ['f2f3','e7e5','g2g4'])game.move(move);
 game.move(botMove(game,'Advanced'));
 assert.match(gameResult(game),/Checkmate.*Black wins/);
 assert.equal(botMove(game,'Advanced'),null);
});
test('draws end open play',()=>{
 const game=new Chess();
 for(let i=0;i<2;i++)for(const move of ['g1f3','g8f6','f3g1','f6g8'])game.move(move);
 assert.match(gameResult(game),/threefold/);
 assert.match(gameResult(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')),/stalemate/);
});

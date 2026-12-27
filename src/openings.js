// All repertoire lines are original curated teaching selections, not an exhaustive
// opening database. Add a line using UCI coordinates (e.g. e2e4), separated by spaces.
const line=(name,moves)=>({name,moves:moves.split(' ')});
const opening=(id,name,side,eco,description,goals,recognition,lines)=>({id,name,side,eco,description,goals,recognition,lines});
export const OPENINGS=[
opening('italian','Italian Game','w','C50–C54','A natural 1.e4 opening that develops quickly and targets the vulnerable f7 square.','Develop the kingside, castle early, and prepare a central d4 break.',5,[
line('Giuoco Pianissimo','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 d2d3 g8f6 e1g1 d7d6 c2c3 e8g8 f1e1 a7a6'),
line('Giuoco Piano','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4 c3d4 c5b4 b1c3'),
line('Two Knights Defense','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8c5 e1g1 d7d6 c2c3 e8g8'),
line('Two Knights · Knight Attack','e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 c6a5 c4b5 c7c6')]),
opening('ruy-lopez','Ruy Lopez','w','C60–C99','The Spanish Opening puts pressure on the knight defending e5 and builds a durable center.','Castle, prepare c3 and d4, and maintain pressure on Black’s center.',5,[
line('Closed Spanish','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8'),
line('Berlin Defense','e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6 b5c6 d7c6 d4e5 d6f5'),
line('Exchange Variation','e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5c6 d7c6 e1g1 f7f6 d2d4 e5d4 f3d4')]),
opening('london','London System','w','D00–D02','A flexible d4 setup with the dark-squared bishop developed outside the pawn chain.','Build a solid triangle with d4, e3 and c3; develop Bf4 before e3.',5,[
line('Classical setup','d2d4 d7d5 g1f3 g8f6 c1f4 e7e6 e2e3 f8d6 f4g3 e8g8 f1d3 c7c5 c2c3'),
line('London vs King’s Indian setup','d2d4 g8f6 g1f3 g7g6 c1f4 f8g7 e2e3 e8g8 f1e2 d7d6 e1g1'),
line('Early c5','d2d4 d7d5 c1f4 c7c5 e2e3 b8c6 c2c3 g8f6 g1f3')]),
opening('queens-gambit','Queen’s Gambit','w','D06–D69','White offers the c-pawn to challenge Black’s claim on the center.','Pressure d5, develop naturally and aim for strong central control.',3,[
line('Queen’s Gambit Declined','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 b8d7'),
line('Queen’s Gambit Accepted','d2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4 c7c5 e1g1'),
line('Slav Defense','d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5 e2e3')]),
opening('scotch','Scotch Game','w','C44–C45','White opens the center early rather than slowly building pressure.','Challenge e5 immediately and develop actively in the open position.',5,[
line('Classical Variation','e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 f8c5 c1e3 d8f6 c2c3 g8e7'),
line('Schmidt Variation','e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 d4c6 b7c6 e4e5 d8e7 d1e2'),
line('Scotch Gambit','e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f1c4 g8f6 e1g1')]),
opening('vienna','Vienna Game','w','C25–C29','White develops the queen’s knight first and keeps the f-pawn flexible.','Support e4 and choose between classical development or an aggressive f4.',3,[
line('Vienna Gambit','e2e4 e7e5 b1c3 g8f6 f2f4 d7d5 f4e5 f6e4 g1f3'),
line('Falkbeer Variation','e2e4 e7e5 b1c3 g8f6 f1c4 b8c6 d2d3 f8b4 g1e2'),
line('Max Lange Defense','e2e4 e7e5 b1c3 b8c6 f1c4 g8f6 d2d3 f8c5')]),
opening('english','English Opening','w','A10–A39','White controls d5 from the flank and often builds a flexible queenside setup.','Fianchetto the king’s bishop, control d5 and preserve central flexibility.',1,[
line('Reversed Sicilian','c2c4 e7e5 b1c3 g8f6 g2g3 d7d5 c4d5 f6d5 f1g2 d5b6 g1f3'),
line('Symmetrical English','c2c4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 g1f3 g8f6'),
line('Anglo-Indian','c2c4 g8f6 b1c3 e7e6 g1f3 d7d5 d2d4')]),
opening('kings-gambit','King’s Gambit','w','C30–C39','White sacrifices a flank pawn for rapid development and central initiative.','Open the f-file and develop quickly; monitor king safety carefully.',3,[
line('Accepted · King’s Knight Gambit','e2e4 e7e5 f2f4 e5f4 g1f3 g7g5 h2h4 g5g4 f3e5'),
line('Accepted · Fischer Defense','e2e4 e7e5 f2f4 e5f4 g1f3 d7d6 d2d4 g7g5 h2h4'),
line('Declined · Classical','e2e4 e7e5 f2f4 f8c5 g1f3 d7d6 b1c3 g8f6')]),
opening('sicilian','Sicilian Defense','b','B20–B99','Black challenges d4 asymmetrically with the c-pawn instead of mirroring e4.','Trade a flank pawn for a central pawn, develop actively, and counterattack.',2,[
line('Najdorf Variation','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3 e7e5 d4b3 c8e6'),
line('Dragon Variation','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6 c1e3 f8g7 f2f3 e8g8'),
line('Classical Sicilian','e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6 b1c3 d7d6 f1e2'),
line('Alapin Variation','e2e4 c7c5 c2c3 g8f6 e4e5 f6d5 d2d4 c5d4 c3d4 d7d6'),
line('Closed Sicilian','e2e4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 d2d3 d7d6')]),
opening('caro-kann','Caro-Kann Defense','b','B10–B19','A solid defense preparing d5 without blocking Black’s light-squared bishop.','Challenge e4 with d5 and develop the bishop before playing e6.',2,[
line('Classical Variation','e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6 g1f3 b8d7'),
line('Advance Variation','e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5'),
line('Exchange Variation','e2e4 c7c6 d2d4 d7d5 e4d5 c6d5 f1d3 b8c6 c2c3 g8f6'),
line('Panov Attack','e2e4 c7c6 d2d4 d7d5 e4d5 c6d5 c2c4 g8f6 b1c3 e7e6')]),
opening('french','French Defense','b','C00–C19','Black prepares a central d5 challenge with e6, often producing a closed pawn structure.','Attack White’s pawn chain with c5 and sometimes f6; solve the light bishop.',2,[
line('Advance Variation','e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6'),
line('Winawer Variation','e2e4 e7e6 d2d4 d7d5 b1c3 f8b4 e4e5 c7c5 a2a3 b4c3 b2c3 g8e7'),
line('Classical Variation','e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7 e4e5 f6d7'),
line('Exchange Variation','e2e4 e7e6 d2d4 d7d5 e4d5 e6d5 g1f3 g8f6 f1d3 f8d6')]),
opening('scandinavian','Scandinavian Defense','b','B01','Black challenges e4 immediately and develops around a straightforward pawn structure.','Exchange the d-pawn for e4 and safely reposition the queen or develop the knight.',2,[
line('Main Line · Qa5','e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c7c6 f1c4 c8f5'),
line('Qd8 Variation','e2e4 d7d5 e4d5 d8d5 b1c3 d5d8 d2d4 g8f6 g1f3 c7c6'),
line('Modern Variation','e2e4 d7d5 e4d5 g8f6 d2d4 f6d5 g1f3 g7g6 f1c4 f8g7')]),
opening('kings-indian','King’s Indian Defense','b','E60–E99','Black lets White occupy the center before attacking it with a compact kingside setup.','Fianchetto, castle, then challenge White’s space with e5 or c5.',6,[
line('Classical Variation','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5 e1g1 b8c6'),
line('Fianchetto Variation','d2d4 g8f6 c2c4 g7g6 g1f3 f8g7 g2g3 e8g8 f1g2 d7d6 e1g1'),
line('Sämisch Variation','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 f2f3 e8g8 c1e3 e7e5')]),
opening('dutch','Dutch Defense','b','A80–A99','Black grabs control of e4 with the f-pawn, at the cost of some kingside weakness.','Build toward an e4 outpost or kingside initiative while developing safely.',2,[
line('Leningrad Dutch','d2d4 f7f5 g2g3 g8f6 f1g2 g7g6 g1f3 f8g7 e1g1 e8g8 c2c4 d7d6'),
line('Stonewall Dutch','d2d4 f7f5 g2g3 g8f6 f1g2 e7e6 g1f3 d7d5 e1g1 c7c6 c2c4 f8d6'),
line('Classical Dutch','d2d4 f7f5 c2c4 g8f6 g1f3 e7e6 g2g3 f8e7 f1g2 e8g8')]),
opening('slav','Slav Defense','b','D10–D19','Black supports d5 with c6 while retaining freedom for the light-squared bishop.','Maintain central solidity and develop the bishop outside the pawn chain.',4,[
line('Main Line','d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5 e2e3'),
line('Exchange Slav','d2d4 d7d5 c2c4 c7c6 c4d5 c6d5 b1c3 g8f6 c1f4 b8c6 e2e3'),
line('Semi-Slav setup','d2d4 d7d5 c2c4 c7c6 b1c3 g8f6 g1f3 e7e6 e2e3 b8d7')]),
opening('nimzo-indian','Nimzo-Indian Defense','b','E20–E59','Black pins the c3 knight, challenging White’s control of e4 without occupying the center immediately.','Develop quickly, pressure e4, and sometimes double White’s c-pawns.',6,[
line('Rubinstein Variation','d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8 f1d3 d7d5 g1f3 c7c5'),
line('Classical Variation','d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 d1c2 e8g8 a2a3 b4c3 c2c3 b7b6'),
line('Sämisch Variation','d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 a2a3 b4c3 b2c3 c7c5 e2e3')])
];

// Build a prefix tree. Every edge is an acceptable move for this repertoire.
export function treeFor(opening){
  const root={children:new Map(),names:new Set(),terminal:false};
  for(const l of opening.lines){
    let n=root;n.names.add(l.name);
    for(const move of l.moves){if(!n.children.has(move))n.children.set(move,{children:new Map(),names:new Set(),terminal:false});n=n.children.get(move);n.names.add(l.name);}
    n.terminal=true;
  }
  return root;
}
export function nodeAt(tree,moves){let n=tree;for(const m of moves){n=n?.children.get(m);if(!n)return null;}return n;}
export function maxDepth(o){return Math.max(...o.lines.map(l=>l.moves.length));}
const positionNotes={
'e2e4':'Claims central space, controls d5 and f5, and opens lines for the bishop and queen.',
'd2d4':'Occupies the center, controls c5 and e5, and frees the dark-squared bishop.',
'c2c4':'Challenges d5 from the flank and keeps the d-pawn flexible.',
'e7e5':'Matches White’s central space and opens lines for Black’s bishop and queen.',
'c7c5':'Challenges d4 asymmetrically and can exchange the c-pawn for a central pawn.',
'c7c6':'Prepares d5 while leaving the light-squared bishop free to develop.',
'e7e6':'Supports a future d5 pawn break and opens the dark-squared bishop.',
'd7d5':'Challenges the center directly and frees the light-squared bishop.',
'f7f5':'Controls e4 and prepares an active setup, but weakens the kingside.',
'g1f3':'Develops a knight toward the center, controls d4/e5 and prepares castling.',
'g8f6':'Develops a knight toward the center and puts pressure on e4 and d5.',
'b1c3':'Develops a knight, reinforcing control of d5 and e4.',
'b8c6':'Develops the knight, adding influence over d4 and e5.',
'g2g3':'Prepares a kingside fianchetto on g2.',
'g7g6':'Prepares a kingside fianchetto on g7.',
'f1g2':'Develops the bishop along the long diagonal.',
'f8g7':'Develops the bishop along the long diagonal.',
'f1c4':'Develops the bishop toward f7, traditionally a sensitive square in Black’s position.',
'f1b5':'Pressures the knight on c6, which supports Black’s central pawn.',
'c1f4':'Develops the bishop outside the pawn chain before e3.',
'f8b4':'Pins or pressures the c3 knight and challenges White’s central control.',
'a7a6':'Controls b5; in the Najdorf it preserves several central and queenside plans.',
'f2f4':'Challenges e5 and creates attacking opportunities, but requires care around the king.',
'c2c3':'Supports d4 or reinforces the central pawn chain.',
'e1g1':'Castles to safety and activates the rook on the f-file.',
'e8g8':'Castles to safety and activates the rook on the f-file.',
'c8f5':'Develops the light-squared bishop before the pawn chain can shut it in.',
'd7d6':'Reinforces central control and frees the light-squared bishop.',
'e2e3':'Supports d4 and opens a line for the light-squared bishop.',
'c5d4':'Exchanges the c-pawn for a central pawn, changing the pawn structure.',
'e4d5':'Exchanges in the center and clarifies the pawn structure.'
};
export function explain(move){
  if(positionNotes[move.uci])return positionNotes[move.uci];
  if(move.captured)return 'This capture changes the central or local pawn structure and follows the selected theoretical line.';
  const t=move.piece.toLowerCase();
  if(t==='n'||t==='b')return 'Repositions a minor piece to influence the position and supports the opening’s development plan.';
  if(t==='p')return 'This pawn move shapes the position and prepares the next step of this opening’s plan.';
  return 'This move coordinates the pieces in the selected theoretical continuation.';
}

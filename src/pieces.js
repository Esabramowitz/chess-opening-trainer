// Original vector chess pieces; no external asset or font dependency.
const art={
p:'<circle cx="24" cy="12" r="6.5"/><path d="M19 18h10l-1 8 6 8H14l6-8z"/><path d="M14 34h20l3 6H11z"/>',
r:'<path d="M11 8h7v6h4V8h4v6h4V8h7v13l-6 3 2 10H15l2-10-6-3z"/><path d="M14 33h20l3 7H11z"/><path d="M17 24h14M15 32h18" fill="none"/>',
n:'<path d="M13 34c0-8 5-14 13-19l-5 2-6 7-7-3 4-9 9-5 2-5 5 5c10 2 13 12 10 27z"/><path d="M13 34h25l3 6H10z"/><circle cx="19.5" cy="13" r="1.6" fill="var(--detail)" stroke="none"/><path d="M27 9c6 8 5 15 1 22" fill="none"/>',
b:'<path d="M20 17c-4-3-4-8 4-13 8 5 8 10 4 13 5 4 7 7 6 10H14c-1-3 1-6 6-10z"/><circle cx="24" cy="4" r="2.3"/><path d="M26 8l-5 7" fill="none" stroke-width="2.5"/><path d="M17 27h14l3 7H14z"/><path d="M14 34h20l3 6H11z"/>',
q:'<path d="M9 14l7 10 4-14 4 13 4-13 4 14 7-10-5 19H14z"/><circle cx="9" cy="12" r="3"/><circle cx="20" cy="8" r="3"/><circle cx="28" cy="8" r="3"/><circle cx="39" cy="12" r="3"/><path d="M14 33h20l4 7H10z"/><path d="M15 29h18" fill="none"/>',
k:'<path d="M24 3v12M18 8h12" stroke-width="3" stroke-linecap="round"/><path d="M24 15c-6-9-17-3-14 5l7 13h14l7-13c3-8-8-14-14-5z"/><path d="M24 15v12M17 30h14" fill="none"/><path d="M16 33h16l5 7H11z"/>'
};
export function pieceSVG(p){
 const white=p===p.toUpperCase();
 return '<svg viewBox="0 0 48 44" aria-hidden="true" style="--detail:'+(white?'#31414a':'#e4e9e0')+'"><g fill="'+(white?'#fff9e9':'#25323b')+'" stroke="'+(white?'#4c6263':'#151e26')+'" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">'+art[p.toLowerCase()]+'</g></svg>';
}

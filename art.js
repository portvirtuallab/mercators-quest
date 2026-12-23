/* The port picture and Chip, shared by index.html (the game) and about.html (the cover page).
   The pictures are in the img folder, 1664 x 936. Every shape here is drawn on top in those same coordinates.
   Movement lives in art.css. */
window.MQ_ART=(()=>{
const C={n:'#0B2D63',b:'#164194',c:'#009FE3',a:'#F9B233',r:'#E84E1B',o:'#DCE6F5',m:'#C9D6EA',i:'#445FA8'};
/* at: where the sign points. p: outline of the building */
const PLACES={
 office:{n:'Playforwarding',s:'Your office',at:[287,202],p:'160,228 220,205 365,200 412,222 412,345 330,378 200,368 162,345'},
 market:{n:'Mercator Marketplace',s:'Access codes',at:[592,250],p:'463,300 500,254 600,250 717,288 717,350 640,388 465,375'},
 sdg:{n:'SDG Lines',s:'Shipping line',at:[846,152],p:'757,165 825,125 917,125 935,150 932,395 850,405 763,392'},
 haulier:{n:'Play Haulier',s:'Road transport',at:[1262,240],p:'1032,292 1215,238 1465,262 1530,285 1528,385 1400,428 1034,395'},
 air:{n:'SDG Airlines',s:'Air cargo',at:[1205,462],p:'1008,520 1015,478 1110,445 1330,470 1390,425 1443,455 1440,490 1487,495 1487,602 1415,625 1280,605 1015,568'}};
const label=(k,on)=>{const o=PLACES[k],[x,y]=o.at,w=o.n.length*9.4+34;return`<g transform="translate(${x} ${y})" pointer-events="none"><g ${on?'class="pin"':''}><path d="M-9-12L0 2L9-12Z" fill="${on?C.a:'#fff'}"/><rect x="${-w/2}" y="-58" width="${w}" height="48" rx="12" fill="${on?C.a:'#fff'}"/><text text-anchor="middle" y="-37" font-family="Sora,Inter,Arial" font-weight="700" font-size="16" fill="${C.n}">${o.n}</text><text text-anchor="middle" y="-19" font-family="Inter,Arial" font-size="13" font-weight="600" fill="${on?C.n:'#65758A'}">${on?'Go here next':o.s}</text></g></g>`};
const gull=(d,s)=>`<g class="gull" style="animation-delay:-${d}s"><path class="flap" style="--s:${s};animation-delay:-${d/7}s" d="M0 0q9-11 18 0q9-11 18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
const glints=[[95,300,0],[60,760,2],[250,850,1],[560,880,3],[930,870,2],[1060,900,0],[1180,250,1],[1600,790,3],[1570,900,1],[640,215,2]].map(([x,y,d])=>`<path class="glint" style="animation-delay:-${d}s" d="M${x} ${y}q11-6 22 0t22 0M${x+30} ${y+14}q9-5 18 0t18 0" fill="none" stroke="#FFE9BF" stroke-width="3" stroke-linecap="round"/>`).join('');
function bay(o={}){return`<svg viewBox="0 0 1664 936" preserveAspectRatio="xMidYMid slice" aria-label="Map of Mercator Bay"><g id="port"><image href="img/port.webp" width="1664" height="936"/>${glints}
 <g class="${o.plain?'':'hs'}" ${o.plain?'':'role="button" tabindex="0" data-egg="cruise" aria-label="A distant cruise ship"'}><g class="cruise"><rect x="-14" y="-34" width="100" height="44" fill="transparent"/><g transform="scale(.36)"><path d="M0-30h190l-22 32H26Z" fill="#fff"/><rect x="26" y="-48" width="130" height="18" fill="${C.o}"/><rect x="42" y="-64" width="94" height="16" fill="#fff"/><rect x="96" y="-84" width="18" height="20" fill="${C.r}"/></g></g></g>
 <defs><linearGradient id="bg1"><stop stop-color="#FFE7A8" stop-opacity=".75"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></linearGradient></defs><g class="beam" pointer-events="none"><path d="M1617 540L1400 500V590Z" fill="url(#bg1)" transform="matrix(-1 0 0 1 3234 0)"/></g>
 <g class="plane" pointer-events="none"><g transform="scale(.6)"><path d="M-10 26L-190 66M-6 40L-160 74" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/><path d="M0 0L60 16L112 4Q126 2 122 12L78 32L92 74L80 78L48 44L20 52L12 66L4 66L6 48L-8 36L-6 30L10 34L40 24L-4 6Z" fill="#fff"/><path d="M60 16L112 4Q126 2 122 12L78 32Z" fill="${C.o}"/></g></g>${gull(2,.8)}${gull(13,.6)}${gull(19,.9)}</g>
 ${o.plain?'':Object.keys(PLACES).map(k=>`<g class="hs" role="button" tabindex="0" data-go="${k}" aria-label="${PLACES[k].n}"><polygon class="hz" points="${PLACES[k].p}"/></g>`).join('')+Object.keys(PLACES).map(k=>label(k,o.next===k)).join('')}</svg>`}
const chip='<img class="chipface" src="img/chip.webp" width="240" height="240" alt="Chip the seagull">';
return{C,PLACES,bay,chip}})();

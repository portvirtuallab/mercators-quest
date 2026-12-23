/* The intro video, in a window on top of the page. Used by index.html and about.html:
   any button with data-intro opens it. To change the video, replace intro.mp4 and img/intro.webp. */
(()=>{let d,v;
const play=()=>{d.close();const p=[...document.querySelectorAll('#pin,.card input')].find(e=>e.offsetParent);if(p)p.focus()};
const start=()=>{v.currentTime=0;v.play().catch(()=>{})};
function build(){d=document.createElement('dialog');d.className='intro';d.setAttribute('aria-label','Mission briefing video');
 d.innerHTML='<video src="intro.mp4" poster="img/intro.webp" controls playsinline preload="auto"></video><p class="introx" role="alert" hidden>The video could not be loaded. You can start the mission without it.</p><div class="introb"><button type="button" class="btn" data-p>Let’s play</button><button type="button" class="btn s" data-r>Watch again</button></div>';
 document.body.append(d);v=d.querySelector('video');
 d.querySelector('[data-p]').onclick=play;d.querySelector('[data-r]').onclick=start;
 d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>v.pause();
 v.onerror=()=>{d.querySelector('.introx').hidden=false};
 /* the video shows its own "Let's play" button near the end: make it work */
 const on=e=>{const r=v.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;return v.currentTime>21&&v.currentTime<22.9&&x>.33&&x<.67&&y>.62&&y<.84};
 v.addEventListener('click',e=>{if(on(e)){e.preventDefault();play()}});v.addEventListener('mousemove',e=>{v.style.cursor=on(e)?'pointer':''})}
document.addEventListener('click',e=>{if(!e.target.closest('[data-intro]'))return;if(!d)build();d.showModal();start()});
})();

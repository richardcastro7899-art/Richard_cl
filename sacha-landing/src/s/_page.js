
/* ======================  SACHA ZAIZOO III  ======================
   Los videos son el eje: portada en video, video institucional que se abre con el scroll, reels en carrusel
   continuo, videos del canal de YouTube. Alrededor: historia en línea de tiempo, proceso por etapas, galería,
   donar y apadrinar, y la guía para quien encuentra un animal.
   Animales, pacientes, videos y reels los cambia el equipo de Sacha desde el panel (panel.php, panel/editor.js).
   Aquí quedan TL (línea de tiempo), CAUSES y DAMT (donación), PLANS (apadrinamiento) y el contenido original. */
/* Las redes y los reels salen de REDES (src/s/redes.json + tools/actualizar_redes.py) */
Object.keys(REDES.cuentas).forEach(function(k){NETS[k].url=REDES.cuentas[k]});
function openStory(){go('reels')}
var BANK=[['Banco','Banco Internacional'],['Cuenta corriente','1400625249'],['A nombre de','Fundación Proyecto Sacha'],['Correo','donaciones.tc@proyectosacha.org']];
/* fotos livianas (webp): -s para miniaturas, -m para tarjetas, sin sufijo para verlas en grande */
function web(k,z){return 'assets/photos/web/'+k+(z?'-'+z:'')+'.webp'}
function nf(n){return Math.round(n).toLocaleString('es-EC')}

/* ---------- cortina de inicio ----------
   Solo el logo. Al cargar, cinco paneles verdes suben escalonados, en capas. */
var PRE={done:false,cbs:[]};
function onPreDone(f){if(PRE.done)f();else PRE.cbs.push(f)}
(function(){var el=$('#pre'),de=document.documentElement,t0=0,MIN=900,MAX=3800,loaded=document.readyState==='complete',out=false;
  if(!el||CT.panel){PRE.done=true;if(el)el.remove();return}
  de.classList.add('pre-on');addEventListener('load',function(){loaded=true});
  function finish(){if(out)return;out=true;
    var done=function(){PRE.done=true;PRE.cbs.splice(0).forEach(function(f){f()})},end=function(){de.classList.remove('pre-on');el.hidden=true};
    if(window.gsap&&!reduced){
      gsap.timeline({onComplete:end})
        .to('#preLogo',{y:-50,autoAlpha:0,duration:.55,ease:'power2.in'})
        .add(done,'-=.15')
        .to('#pre .pre-panels i',{yPercent:-104,duration:1.1,ease:'power4.inOut',stagger:.085},'-=.2')}
    else{done();end()}}
  requestAnimationFrame(function(){t0=performance.now();(function tick(){var t=performance.now()-t0;if((loaded&&t>=MIN)||t>MAX){finish();return}requestAnimationFrame(tick)})()});
})();

/* ---------- navegación y cabecera ---------- */
function hdrH(){var z=$('#zh');return z?z.offsetHeight:76}
function closeMenu(){var m=$('#zMenu');if(!m)return;m.hidden=true;$('#zBurger').setAttribute('aria-expanded','false');document.documentElement.classList.remove('menu-open')}
$('#zBurger').addEventListener('click',function(){var o=$('#zMenu').hidden;$('#zMenu').hidden=!o;this.setAttribute('aria-expanded',String(o));document.documentElement.classList.toggle('menu-open',o)});
function go(id,ya){closeMenu();var el=document.getElementById(id);if(!el)return;var off=id==='video'?0:-hdrH()+1;
  var caja=$({podcast:'.podx',prensa:'#prensa .zwrap'}[id]||'#_');if(caja){var sobra=innerHeight-hdrH()-caja.offsetHeight;off=parseFloat(getComputedStyle(el).paddingTop)-hdrH()-Math.max(12,sobra/2)}
  if(window.__lenis){window.__lenis.scrollTo(id==='inicio'?0:el,ya===true?{offset:off,immediate:true,force:true}:{offset:off,duration:1.4});return}
  window.scrollTo({top:id==='inicio'?0:Math.max(0,el.getBoundingClientRect().top+scrollY+off),behavior:ya===true?'instant':reduced?'auto':'smooth'})}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
var SPY=['video','galeria','encuentras','reels','nosotros','proceso','podcast','prensa','ayuda','ubicacion'],lastA='__';
function onScroll(){
  var H=document.documentElement.scrollHeight-innerHeight,a=null,hero=$('#inicio'),top=hero?hero.offsetHeight-hdrH()-10:300;
  $('#zh').classList.toggle('is-top',scrollY<top);$('#zh').classList.toggle('is-s',scrollY>40);
  SPY.forEach(function(id){var el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=hdrH()+160)a=id});
  if(a!==lastA){lastA=a;$$('#znav a').forEach(function(l){l.setAttribute('aria-current',l.getAttribute('data-go')===a?'true':'false')})}
}
addEventListener('scroll',function(){if(!onScroll.r){onScroll.r=requestAnimationFrame(function(){onScroll.r=0;onScroll()})}},{passive:true});
addEventListener('resize',onScroll);
document.addEventListener('click',function(e){
  var a=e.target.closest('a[href="#"]');if(a&&!a.hasAttribute('data-follow'))e.preventDefault();
  var f=e.target.closest('a[href^="#"][data-go]');if(f)e.preventDefault();
  var at=e.target.closest('[data-at-go]');if(at)setTab(at.getAttribute('data-at-go'));
});

/* ---------- videos que se reproducen solos cuando están en pantalla ---------- */
function autoVid(v,th){if(!v)return;var play=function(){var p=v.play();if(p&&p.catch)p.catch(function(){})};if(reduced)return;
  if(!canIO){play();return}new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(!v.__userPaused)play()}else v.pause()})},{threshold:th||.15}).observe(v)}
/* ---------- video institucional ----------
   Se reproduce cuando la ventana termina de abrirse (lo controla la animación) o al aparecer, si no hay scroll. */
var iv=$('#immVid'),fr=$('#immFrame');
/* si está el video de presentación de la fundación, se muestra su primer cuadro en vez de la imagen fija */
iv.addEventListener('loadedmetadata',function(){if(/presentacion\.mp4/.test(iv.currentSrc||'')){$('#immSnd').hidden=false;iv.removeAttribute('poster');iv.preload='auto';if(iv.currentTime<.1)try{iv.currentTime=.5}catch(e){}}});
function ivPaint(){fr.classList.toggle('is-sound',!iv.muted);var b=$('#immSnd');b.innerHTML=ico(iv.muted?'i-mute':'i-vol')+'<span>'+(iv.muted?'Activar sonido':'Silenciar')+'</span>';b.setAttribute('aria-label',iv.muted?'Activar sonido':'Silenciar')}
function ivPlay(){var p=iv.play();if(p&&p.catch)p.catch(function(){})}
function ivStop(){iv.pause()}
$('#immFs').addEventListener('click',function(){var v=iv,fn=v.requestFullscreen||v.webkitRequestFullscreen||v.webkitEnterFullscreen;if(!fn){toast('Pantalla completa no disponible aquí');return}try{var p=fn.call(v);v.controls=true;if(p&&p.catch)p.catch(function(){v.controls=false;toast('Pantalla completa no disponible aquí')})}catch(e){v.controls=false}ivPlay()});
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)iv.controls=false});
$('#immSnd').addEventListener('click',function(){iv.muted=!iv.muted;if(!iv.muted){iv.loop=false;if(iv.ended)iv.currentTime=0;ivPlay()}ivPaint()});
iv.addEventListener('volumechange',ivPaint);
iv.addEventListener('timeupdate',function(){if(iv.duration)$('#immBar').style.width=(iv.currentTime/iv.duration*100)+'%'});
iv.addEventListener('ended',function(){iv.muted=true;iv.loop=true;ivPlay();ivPaint()});
$('.imm-bar').addEventListener('click',function(e){if(!iv.duration)return;var r=this.getBoundingClientRect();iv.currentTime=Math.max(0,Math.min(.99,(e.clientX-r.left)/r.width))*iv.duration});
ivPaint();

/* ---------- nuestra historia: línea de tiempo ----------
   Fuentes: la web de la fundación, Expreso (2023) y el canal de YouTube de Proyecto Sacha. */
var TL=[
 {y:'2018',t:'Llega Sacha',d:'Un ocelote de días de nacido, rescatado de una tienda en Vinces. Comía cada dos o tres horas y pasó sus primeros días en incubadora.',ph:'ocelote'},
 {y:'2018',t:'Zafira y Vicenta',d:'Una ocelote con quemaduras en las patas y una monita aulladora bebé. Con ellas entendimos que la fauna silvestre necesitaba un lugar propio.',ph:'mono'},
 {y:'2021',t:'“Tu casa no es mi hábitat”',d:'Una campaña para frenar el tráfico de fauna silvestre, junto a aliados que conservan sus ecosistemas.',ph:'iguana'},
 {y:'2022',t:'Serpientes del Guayas',d:'Un programa para conservar serpientes y una guía para saber qué hacer si aparece una en casa.',ph:'serpiente'},
 {y:'2022',t:'Rescate en el incendio forestal',d:'Rescatamos fauna durante el incendio de Cerro Azul, en Guayaquil. Ese año auxiliamos a cerca de 1.100 animales.',ph:'tamandua'},
 {y:'2023',t:'Más de 3.500 animales',d:'Rescatados, recuperados o reubicados desde 2018, en coordinación con la autoridad ambiental.',ph:'lechuza'},
 {y:'2025',t:'653 rescates en un año',d:'549 fueron en zonas urbanas. La fauna silvestre también vive en la ciudad.',ph:'zarigueya'},
 {y:'Hoy',t:'Más de 5.400 animales cuidados',d:'Sacha y Zafira ya son libres. Seguimos rescatando en Guayaquil, rehabilitando en Santa Elena y liberando.',ph:'manglar'}
];
$('#tl').insertAdjacentHTML('beforeend',TL.map(function(x,i){var p=PH[x.ph],same=i&&TL[i-1].y===x.y;return '<li class="tl-i'+(same?' is-same':'')+'" data-tl="'+i+'"><span class="tl-dot" aria-hidden="true"></span><div class="tl-y"><b>'+esc(x.y)+'</b></div><div class="tl-c"><h3>'+esc(x.t)+'</h3><p>'+esc(x.d)+'</p></div><figure class="tl-img"><img src="'+web(x.ph,'s')+'" alt="" loading="lazy" style="object-position:'+(p.pos||'50% 50%')+'"></figure></li>'}).join(''));
$('#histCard').insertAdjacentHTML('afterbegin','<span class="mcard-year" id="histYear">2018</span>');
function setTl(i){$$('.tl-i').forEach(function(li,k){li.classList.toggle('is-on',k<=i);li.classList.toggle('is-now',k===i)});var y=$('#histYear');if(y&&y.textContent!==TL[i].y){y.textContent=TL[i].y;if(window.gsap&&!reduced)gsap.fromTo(y,{yPercent:60,autoAlpha:0},{yPercent:0,autoAlpha:1,duration:.5,ease:'power3.out'})}}

/* ---------- cómo trabajamos ---------- */
[
 {title:'Lo atendemos al llegar',text:'Evaluamos su estado y lo estabilizamos. Necesita exámenes y cuidados, como un perro o un gato.'},
 {title:'Informamos a la autoridad',text:'Reportamos cada ingreso a la autoridad ambiental. Solo liberamos con su permiso.'},
 {title:'Lo llevamos a Santa Elena',text:'Desde Guayaquil viaja a nuestro refugio rural en Chanduy. Cada traslado necesita vehículo, combustible y alguien que lo cuide en el camino.'},
 {title:'Lo cuidamos hasta que pueda volver',text:'En el refugio de Santa Elena, la rehabilitación puede tomar meses. Si un animal no puede volver a su hábitat, se queda bajo nuestro cuidado.'}
].forEach(function(x,i){Object.assign(STEPS[i],x)});
$('#procNav').innerHTML=STEPS.map(function(s,i){return '<li data-pi="'+i+'"><button type="button" data-pgo="'+i+'"><b>'+esc(s.title)+'</b></button><p>'+esc(s.text)+'</p><i aria-hidden="true"><em></em></i></li>'}).join('');
$('#procCards').innerHTML=STEPS.map(function(s,i){var p=PH[s.ph];return '<article class="pcard" data-pc="'+i+'"><img src="'+web(s.ph)+'" alt="" loading="lazy" style="object-position:'+(p.pos||'50% 50%')+'"><div class="pcard-sh" aria-hidden="true"></div><div class="pcard-t"><h3>'+esc(s.title)+'</h3><p class="pcard-p">'+esc(s.text)+'</p></div></article>'}).join('');
var PI=-1;function setProc(i){if(i===PI)return;PI=i;$$('#procNav li').forEach(function(li,k){li.classList.toggle('is-on',k===i);li.classList.toggle('is-done',k<i)})}
function procFill(p){$$('#procNav li em').forEach(function(em,k){em.style.transform='scaleX('+Math.max(0,Math.min(1,p*STEPS.length-k)).toFixed(3)+')'})}
document.addEventListener('click',function(e){var b=e.target.closest('[data-pgo]');if(!b)return;var i=+b.getAttribute('data-pgo'),st=window.__procST;if(st){var y=st.start+(st.end-st.start)*((i+.5)/STEPS.length);if(window.__lenis)__lenis.scrollTo(y,{duration:1.1});else scrollTo({top:y,behavior:'smooth'})}else setProc(i)});
setProc(0);

/* ---------- carrusel genérico que avanza solo y se arrastra (galería y pacientes) ---------- */
function Loop(root,opt){
  var track=$('.loop-t',root),html=track.innerHTML,L={x:0,v:0,drag:false,hover:false,vis:true,moved:0,speed:opt.speed||40};
  /* oculto o vacío no se mide: se queda con una sola copia hasta que se vea */
  function fill(){track.innerHTML=html;var setW=html&&root.offsetWidth?track.scrollWidth:0;if(!setW){L.setW=0;L.x=0;return}var n=Math.max(2,Math.ceil((innerWidth*2)/Math.max(1,setW))+1),s=html;for(var i=1;i<n;i++)s+=html.replace(/<(figure|article)/g,'<$1 aria-hidden="true" data-clone=""');track.innerHTML=s;L.setW=setW;$$('[data-clone] button,[data-clone] a',track).forEach(function(b){b.setAttribute('tabindex','-1')})}
  fill();L.refill=fill;L.set=function(h){html=h;fill()};
  function wrap(){if(L.setW>0){while(L.x<=-L.setW)L.x+=L.setW;while(L.x>0)L.x-=L.setW}}
  function paint(){track.style.transform='translate3d('+L.x.toFixed(1)+'px,0,0)';if(opt.scale){var cx=innerWidth/2;$$('.loop-i',track).forEach(function(it){var r=it.getBoundingClientRect(),d=Math.min(1,Math.abs(r.left+r.width/2-cx)/(innerWidth*.6));it.style.setProperty('--k',(1-d).toFixed(3))})}}
  var last=performance.now();
  function tick(now){var dt=Math.min(.05,(now-last)/1000);last=now;if(!L.drag){if(!L.hover&&L.vis&&!document.body.classList.contains('lock')&&!reduced)L.x-=L.speed*dt;L.x+=L.v*dt;L.v*=Math.pow(.04,dt)}wrap();paint();requestAnimationFrame(tick)}
  requestAnimationFrame(tick);
  var sx=0,lx=0,lt=0;
  root.addEventListener('pointerdown',function(e){if(e.button>0)return;L.drag=true;L.moved=0;sx=lx=e.clientX;lt=performance.now();L.v=0;root.classList.add('is-drag')});
  addEventListener('pointermove',function(e){if(!L.drag)return;var dx=e.clientX-lx,now=performance.now();L.x+=dx;L.moved+=Math.abs(dx);L.v=dx/Math.max(.008,(now-lt)/1000)*.6;lx=e.clientX;lt=now},{passive:true});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){if(!L.drag)return;L.drag=false;root.classList.remove('is-drag')})});
  root.addEventListener('click',function(e){if(L.moved>6){e.stopPropagation();e.preventDefault()}},true);
  root.addEventListener('dragstart',function(e){e.preventDefault()});
  if(matchMedia('(hover:hover)').matches){root.addEventListener('mouseenter',function(){L.hover=true});root.addEventListener('mouseleave',function(){L.hover=false})}
  if(canIO)new IntersectionObserver(function(es){L.vis=es[0].isIntersecting},{threshold:0}).observe(root);
  var rz=0;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){fill();wrap()},200)});
  return L;
}

/* ---------- reels de Instagram: el del centro se reproduce sin sonido; al tocarlo se ve completo aquí mismo ---------- */
var RB={};REDES.reels.forEach(function(x){RB[igId(x.url)]=x});
CT.def('reels',{titulo:$('#reelsT').textContent,texto:$('#reelsP').textContent,lista:REDES.reels.map(function(x){return {url:x.url,t:x.t}})},renderReels);
var R={list:[],n:0,pos:0,drag:false,hover:false,inView:false,cur:-1,live:-1};
function rImg(x){return med(x.foto)||(RB[x.id]||{}).img||''}
function rVid(x){return med(x.vid)||(RB[x.id]||{}).vid||''}
function rCard(x,i){var im=rImg(x),vi=rVid(x);return '<button type="button" class="reel" data-rk="'+i+'" aria-haspopup="dialog" aria-label="Ver reel: '+esc(x.t)+'">'+(im?'<img src="'+esc(im)+'" alt="" loading="lazy" width="540" height="960">':'')+(vi?'<video muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" aria-hidden="true" data-src="'+esc(vi)+'"></video>':'')+'<span class="reel-b"><b>'+esc(x.t)+'</b><em>'+ico('i-play')+'Ver reel</em></span></button>'}
function renderReels(){
  var c=CT.now.reels,v=[];CT.texto('#reelsT','#reelsP',c);R.list=c.lista;
  c.lista.forEach(function(x,i){v.push(i)});if(v.length){var una=v.slice();while(v.length<5)v=v.concat(una)}  /* con pocos reels, el carrusel los repite */
  R.n=v.length;R.live=-1;R.cur=-1;$('#krl').hidden=!v.length;
  $('#reelsT2').innerHTML=v.map(function(i){return rCard(c.lista[i],i)}).join('');
  $$('.reel video').forEach(function(v){v.muted=true;v.addEventListener('playing',function(){if(v===reelV(R.live))v.classList.add('is-play')})});
  layoutReels()}
function reelV(k){var c=$$('.reel')[k];return c?$('video',c):null}
function reelLoad(v){if(v&&!v.getAttribute('src')){v.preload='auto';v.src=v.getAttribute('data-src')}}
/* reproduce solo el reel centrado y va cargando el siguiente */
function playReel(){
  var k=R.inView&&!reduced&&!document.hidden&&RV<0?R.cur:-1;if(k===R.live)return;
  var a=reelV(R.live),b=reelV(k);R.live=k;
  if(a){a.classList.remove('is-play');a.pause()}
  if(b){reelLoad(b);try{b.currentTime=0}catch(e){}var pr=b.play();if(pr&&pr.catch)pr.catch(function(){});reelLoad(reelV((k+1)%R.n))}
}
document.addEventListener('visibilitychange',playReel);
function layoutReels(){
  var cards=$$('.reel'),n=cards.length,W=innerWidth,cw=cards[0]?cards[0].offsetWidth:280,gap=Math.min(36,W*.03),step=W<700?cw+14:cw*.82+gap;
  if(!n)return;
  var near=((Math.round(R.pos)%n)+n)%n,lim=Math.min(3.4,n/2);
  cards.forEach(function(el,k){var d=k-R.pos;d=((d%n)+n)%n;if(d>n/2)d-=n;var ad=Math.abs(d),
    x=d*step,rot=W<700?0:Math.max(-1,Math.min(1,d))*-22,sc=W<700?1-.08*Math.min(1,ad):Math.max(.72,1-.1*ad),bl=W<700?Math.min(2,ad*2):Math.min(6,ad*2.2),op=W<700?(ad>1.5?0:1):Math.max(0,Math.min(1,(lim-ad)*2.5))*(1-.2*Math.min(3,ad));
    el.style.transform='translateX('+x.toFixed(1)+'px) rotateY('+rot.toFixed(2)+'deg) scale('+sc.toFixed(3)+')';el.style.setProperty('--dim',Math.min(.45,ad*.16).toFixed(3));el.style.opacity=op.toFixed(3);el.style.zIndex=String(50-Math.round(ad*10));
    el.classList.toggle('is-on',k===near);el.setAttribute('tabindex',ad<1.5?'0':'-1');el.setAttribute('aria-hidden',ad>2?'true':'false')});
  R.cur=near;playReel();
}
/* giro continuo: casi se detiene cuando un reel está en el centro (unos 6 s para verlo) y pasa rápido al siguiente */
(function(){var last=performance.now(),acc=0;function tick(now){var dt=Math.min(.05,(now-last)/1000);last=now;if(!R.drag&&!R.hover&&R.inView&&!document.hidden&&!reduced&&!R.tw&&RV<0&&R.n){var f=Math.abs(R.pos-Math.round(R.pos))*2,v=.035+1.2*f*f;R.pos+=v*dt;acc+=dt;if(acc>=1/30||v>.2){acc=0;layoutReels()}}requestAnimationFrame(tick)}requestAnimationFrame(tick)})();
function reelTo(target){if(window.gsap&&!reduced){R.tw=gsap.to(R,{pos:target,duration:.7,ease:'power3.out',onUpdate:layoutReels,onComplete:function(){R.tw=null}})}else{R.pos=target;layoutReels()}}
(function(){var el=$('#krl'),sx=0,lx=0,moved=0;
  el.addEventListener('pointerdown',function(e){if(e.button>0)return;R.drag=true;moved=0;sx=lx=e.clientX;if(R.tw){R.tw.kill();R.tw=null}el.classList.add('is-drag')});
  addEventListener('pointermove',function(e){if(!R.drag)return;var c=$('.reel'),cw=c?c.offsetWidth:280,step=innerWidth<700?cw+14:cw*.82+30,dx=e.clientX-lx;moved+=Math.abs(dx);R.pos-=dx/step;lx=e.clientX;layoutReels()},{passive:true});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){if(!R.drag)return;R.drag=false;el.classList.remove('is-drag');reelTo(Math.round(R.pos))})});
  el.addEventListener('click',function(e){if(moved>6){e.stopPropagation();e.preventDefault()}},true);
  el.addEventListener('dragstart',function(e){e.preventDefault()});
  if(matchMedia('(hover:hover)').matches){el.addEventListener('mouseenter',function(){R.hover=true});el.addEventListener('mouseleave',function(){R.hover=false})}
  el.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))R.hover=true});el.addEventListener('focusout',function(){R.hover=false});
  el.addEventListener('keydown',function(e){if(e.key==='ArrowRight')reelTo(Math.round(R.pos)+1);if(e.key==='ArrowLeft')reelTo(Math.round(R.pos)-1)});
  if(canIO)new IntersectionObserver(function(es){R.inView=es[0].isIntersecting;R.cur=-1;layoutReels()},{threshold:.25}).observe(el);else R.inView=true;
  addEventListener('resize',layoutReels);
})();

/* ---------- visor de reels ----------
   Se ve nuestra copia del video: empieza al primer toque y no deja cookies. Si falta la copia, se usa el reproductor
   oficial de Instagram (con permiso y donde se puede incrustar).
   «solo»: Instagram no deja reproducirlo fuera de su app (usa música comercial). */
var RV=-1,rvLast=null;
function rvPlay(x){
  if(x.solo||rvSrc(x)||!ckTer()){rvOwn();return}
  var im=rImg(x);$('#rv').classList.remove('is-own');
  $('#rvV').innerHTML=(im?'<img src="'+esc(im)+'" alt="">':'')+'<iframe src="https://www.instagram.com/p/'+x.id+'/embed/" title="Reel de Instagram: '+esc(x.t)+'" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share" allowfullscreen scrolling="no"></iframe>';
  var f=$('#rvV iframe');f.addEventListener('load',function(){f.classList.add('is-on')})}
function rvSrc(x){return med(x.vid)||(RB[x.id]||{}).full||''}
function rvOwn(){
  var x=R.list[RV],v=rvSrc(x),im=rImg(x);$('#rv').classList.add('is-own');
  $('#rvV').innerHTML=v?'<video controls autoplay playsinline loop src="'+esc(v)+'"'+(im?' poster="'+esc(im)+'"':'')+'></video>':(im?'<img src="'+esc(im)+'" alt="">':'')+'<div class="igv-msg">'+(x.solo?'<p>Este reel se ve en Instagram.</p>':ckTer()?'<p>El reproductor de Instagram no se pudo abrir aquí.</p>':ckPide('Instagram','reel'))+'</div>'}
function openRv(i){
  var was=RV<0,n=R.list.length;if(!n)return;RV=(i+n)%n;var x=R.list[RV];if(was)rvLast=document.activeElement;
  $('#rvT').textContent=x.t;$('#rvIg').href=x.url;$$('#rv [data-rv]').forEach(function(b){b.hidden=n<2});rvPlay(x);
  if(was){$('#rv').hidden=false;document.body.classList.add('lock');playReel();$('#rvX').focus({preventScroll:true});if(window.gsap&&!reduced)gsap.fromTo('.igv-box',{y:36,autoAlpha:0},{y:0,autoAlpha:1,duration:.45,ease:'power3.out',clearProps:'transform'})}}
function closeRv(){if(RV<0)return;RV=-1;$('#rv').hidden=true;$('#rvV').innerHTML='';document.body.classList.remove('lock');R.hover=false;R.live=-1;playReel();if(rvLast&&rvLast.focus)rvLast.focus({preventScroll:true})}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-rk]');if(b){openRv(+b.getAttribute('data-rk'));return}
  if(RV<0)return;var n=e.target.closest('[data-rv]');if(n){openRv(RV+ +n.getAttribute('data-rv'));return}
  if(e.target.closest('#rvX')||e.target===$('#rv')||e.target.classList.contains('igv-box'))closeRv()});
document.addEventListener('keydown',function(e){if(RV<0)return;if(e.key==='Escape')closeRv();if(e.target.tagName!=='VIDEO'){if(e.key==='ArrowRight')openRv(RV+1);if(e.key==='ArrowLeft')openRv(RV-1)}
  if(e.key==='Tab'){var els=$$('#rvV video,#rvV iframe,#rv button,#rv a').filter(function(x){return x.offsetParent!==null||x.closest('.igv-box')}),a=els[0],z=els[els.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});

/* ---------- videos del canal de Proyecto Sacha: se eligen y se ven aquí mismo con el reproductor de YouTube ----------
   El reproductor se carga solo cuando alguien elige un video. Son botones, no enlaces: nada abre YouTube salvo «Ver en YouTube». */
var YB={};Object.keys(REDES.videos).forEach(function(g){REDES.videos[g].forEach(function(x){YB[x.id]=1})});
CT.def('videos',{titulo:$('#podT').textContent,texto:$('#podP').textContent,grupos:Object.keys(REDES.videos).map(function(g){return {n:g,l:REDES.videos[g]}})},renderVideos);
var YP={tab:0,v:null,on:false};
function ytUrl(v){return 'https://www.youtube.com/watch?v='+v.id}
function ytImg(v,big){var m=med(v.foto);if(m||YB[v.id])return '<img src="'+esc(m||'assets/redes/yt/'+v.id+'.webp')+'" alt="" '+(big?'width="1280" height="720"':'loading="lazy"')+'>';return '<img data-yi src="https://i.ytimg.com/vi/'+v.id+'/'+(big?'maxres':'hq')+'default.jpg" alt="" referrerpolicy="no-referrer">'}
function ytHtml(v){return '<button type="button" class="ytp-a" data-yt="'+v.id+'" aria-label="Reproducir: '+esc(v.t)+'">'+ytImg(v,true)+'<span class="ytp-ov"></span><span class="ytp-play" aria-hidden="true">'+ico('i-play')+'</span></button>'}
function ytCover(v){YP.v=v;YP.on=false;$('#ytpV').innerHTML=ytHtml(v);$('#ytpNow').textContent=v.t}
/* una lista larga se desplaza dentro de su espacio: la página no se alarga */
function tope(el,mas){el.classList.toggle('is-tope',mas);if(mas)el.setAttribute('data-lenis-prevent','');else el.removeAttribute('data-lenis-prevent');el.scrollTop=0}
function ytMark(){$$('#ytpList .ytp-i').forEach(function(a){if(YP.v&&a.getAttribute('data-yt')===YP.v.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
function renderVideos(){
  var c=CT.now.videos,g=c.grupos.filter(function(x){return x.l.length}),ids=[];CT.texto('#podT','#podP',c);
  g.forEach(function(x){x.l.forEach(function(v){ids.push(v.id)})});$('#ytp').hidden=!g.length;YP.g=g;YP.tab=Math.min(YP.tab,Math.max(0,g.length-1));
  $('#ptabs').hidden=g.length<2;$('#ptabs').innerHTML=g.map(function(x,i){return '<button type="button" role="tab" aria-selected="'+(i===YP.tab)+'" data-pt="'+i+'">'+esc(x.n)+'</button>'}).join('')+'<i class="ptabs-i" aria-hidden="true"></i>';
  if(!YP.on||ids.indexOf(YP.v.id)<0)YP.on=false;
  if(g.length)renderYT(false);moveInd('#ptabs','.ptabs-i')}
function renderYT(anim){
  var L=YP.g[YP.tab].l,nuevo=!YP.on;if(nuevo)ytCover(L[0]);
  $('#ytpList').innerHTML=L.map(function(x){return '<li><button type="button" class="ytp-i" data-yt="'+x.id+'" aria-label="Reproducir: '+esc(x.t)+'"><span class="ytp-th">'+ytImg(x)+'<i>'+ico('i-play')+'</i></span><span class="ytp-t"><b>'+esc(x.t)+'</b></span></button></li>'}).join('');tope($('#ytpList'),L.length>4);ytMark();
  if(anim&&window.gsap&&!reduced){if(nuevo){gsap.fromTo('#ytpV img',{scale:1.12,opacity:.4},{scale:1,opacity:1,duration:.9,ease:'power3.out'});gsap.fromTo('#ytpNow',{y:14,autoAlpha:0},{y:0,autoAlpha:1,duration:.5,ease:'power3.out'})}gsap.from('#ytpList li',{x:30,autoAlpha:0,duration:.5,stagger:.04,ease:'power3.out'})}
}
function ytPlay(v){
  ytCover(v);YP.on=true;ytMark();var box=$('#ytpV');
  if(!/^https?:$/.test(location.protocol)){ytMsg();return}
  if(!ckTer()&&!CT.IA){YP.on=false;box.insertAdjacentHTML('beforeend','<div class="ytp-msg">'+ckPide('YouTube','video')+'</div>');$('[data-ck-ver]',box).focus({preventScroll:true});ytVe();return}
  box.insertAdjacentHTML('beforeend','<iframe src="https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0&playsinline=1&hl=es" title="'+esc(v.t)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>');
  var fr=$('iframe',box);fr.addEventListener('load',function(){fr.classList.add('is-on')});$('.ytp-a',box).setAttribute('tabindex','-1');fr.focus({preventScroll:true});ytVe()
}
function ytVe(){
  var box=$('#ytpV'),r=box.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight){var y=scrollY+r.top-Math.max(84,(innerHeight-r.height)/2);if(window.__lenis)__lenis.scrollTo(y,{duration:.8});else scrollTo({top:y,behavior:reduced?'auto':'smooth'})}
}
/* donde no se permite incrustar YouTube (archivo abierto sin servidor o vista previa), queda el enlace directo */
function ytMsg(){var box=$('#ytpV'),f=$('iframe',box);if(f)f.remove();YP.on=false;if(!$('.ytp-msg',box))box.insertAdjacentHTML('beforeend','<div class="ytp-msg" role="status"><p>El reproductor de YouTube no se pudo abrir aquí.</p><a class="zbtn zbtn-light" href="'+ytUrl(YP.v)+'" target="_blank" rel="noopener"><span class="zbtn-t">Ver en YouTube</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></a></div>')}
document.addEventListener('securitypolicyviolation',function(e){var u=e.blockedURI||'';if(!/frame|child|default/.test(e.effectiveDirective||e.violatedDirective||'frame'))return;if(/youtube/.test(u))ytMsg();if(/instagram/.test(u)&&RV>=0&&$('#rvV iframe'))rvOwn()});
document.addEventListener('click',function(e){
  var a=e.target.closest('[data-yt]');if(a){var id=a.getAttribute('data-yt');YP.g.some(function(g){return g.l.some(function(x){if(x.id===id){ytPlay(x);return true}})});return}
  var t=e.target.closest('[data-pt]');if(!t)return;YP.tab=+t.getAttribute('data-pt');$$('#ptabs [data-pt]').forEach(function(x){x.setAttribute('aria-selected',String(x===t))});moveInd('#ptabs','.ptabs-i');renderYT(true)});
function moveInd(wrap,ind){var b=$(wrap+' [aria-selected="true"]'),i=$(wrap+' '+ind);if(!b||!i)return;var st={x:b.offsetLeft,width:b.offsetWidth};if(window.gsap&&!reduced)gsap.to(i,Object.assign({duration:.5,ease:'power3.out'},st));else{i.style.transform='translateX('+st.x+'px)';i.style.width=st.width+'px'}}

/* ---------- conócelos: fotos que se deslizan; cada una abre la ficha de la especie ----------
   Solo especies identificadas en la foto. Los pasos «Haz esto / No hagas esto» salen de FICHAS (s/_tool.js) o de do/dont. */
var SP=[];
CT.def('animales',{titulo:$('#galT').textContent,texto:$('#galP').textContent,lista:[
 {id:'zarigueya',t:'Zarigüeya',sci:'Didelphis marsupialis',k:'No es una amenaza: casi siempre se va sola de noche.',d:'Come insectos, frutas y carroña. Ayuda a controlar plagas y a dispersar semillas.'},
 {id:'iguana',t:'Iguana',sci:'Iguana iguana',k:'Verla tomando sol en un techo o un parque es normal.',d:'La iguana verde come plantas. Si está sana, no necesita que la muevan.'},
 {id:'lechuza',t:'Lechuza',sci:'Tyto furcata',k:'Vive cerca de ti y te ayuda: caza roedores.',d:'Sale de noche y suele anidar en techos y construcciones.'},
 {id:'serpiente',t:'Boa',sci:'Boa imperator',k:'No es venenosa, pero a simple vista no puedes saberlo. Aléjate.',d:'Atrapa a sus presas apretándolas, sobre todo roedores y aves.'},
 {id:'perezoso',t:'Perezoso',sci:'Bradypus variegatus',k:'En el suelo corre peligro. Mantén lejos a perros y personas.',d:'Pasa casi toda su vida en los árboles. Los cables, las vías y los perros son sus mayores riesgos.'},
 {id:'aves',t:'Loro',sci:'Pionus menstruus',k:'Muchos loros son víctimas del tráfico. No los compres.',d:'Su lugar es en libertad, con su bandada. Comprar uno alimenta el negocio.'},
 {id:'mono',t:'Mono aullador',sci:'Alouatta palliata',k:'Si está en el suelo o en la ciudad, algo le pasó. Llama al 911.',d:'Se oye mucho antes de verse. Hemos atendido a varios con desnutrición y lesiones.'},
 {id:'ocelote',t:'Ocelote',sci:'Leopardus pardalis',k:'Aléjate despacio, sin correr, y llama al 911.',d:'Es un felino nocturno, la especie de Sacha. La mascotización y los perros sueltos lo ponen en riesgo.'},
 {id:'tamandua',t:'Oso hormiguero',sci:'Tamandua mexicana',k:'Si se para en dos patas, se está defendiendo. Dale espacio.',d:'Come hormigas y termitas, y trepa con ayuda de su cola. Los perros de la ciudad suelen herirlo.',ani:'grande',
  do:['Mantén lejos a los perros: son su mayor peligro en la ciudad.','Llama al 911 y di dónde está, con una calle y una referencia.'],dont:['No intentes cargarlo: tiene garras fuertes.','No le des comida.']},
 {id:'cocodrilo',t:'Cocodrilo',sci:'Crocodylus acutus',k:'Es peligroso. Mantente lejos del agua y de la orilla.',d:'Vive en los manglares y esteros del golfo de Guayaquil. Siempre estuvo aquí: la ciudad llegó después.'},
 {id:'sapo',t:'Sapo',sci:'Rhinella marina',k:'Déjalo seguir su camino y aleja a tus mascotas.',d:'Aparece en patios y jardines cuando llueve. Su piel tiene toxinas: no lo toques.'},
 {id:'caiman',t:'Caimán',sci:'Caiman crocodilus',k:'Puede morder. Obsérvalo siempre a distancia.',d:'Vive en ríos, lagunas y pantanos. Es más pequeño que el cocodrilo.'}
].map(function(x){var f=FICHAS.filter(function(y){return y.id===x.id})[0]||{},p=PH[x.id]||{};return {f:x.id,t:x.t,sci:x.sci,k:x.k,d:x.d,do:x.do||f.do||[],dont:x.dont||f.dont||[],ani:x.ani||f.ani,pos:p.pos,cred:p.by?'Foto: '+p.by+' · '+p.lic:''}})},renderSP);
function spImg(g,z){return med(g.foto)||(g.f&&PH[g.f]?web(g.f,z):'')}
function spPic(g,z,at){var u=spImg(g,z);return u?'<img src="'+esc(u)+'" alt="" '+at+' loading="lazy" style="object-position:'+g.pos+'">':''}
function rowHTML(list){return list.map(function(g){return '<figure class="loop-i ph"><button class="ph-b" data-sp="'+SP.indexOf(g)+'" aria-label="'+esc(g.t)+': conocerlo y saber qué hacer">'+spPic(g,'m','draggable="false"')+'<span class="ph-cap">'+esc(g.t)+'</span></button></figure>'}).join('')}
var row1=null,row2=null;
function renderSP(){
  var c=CT.now.animales;SP=c.lista;CT.texto('#galT','#galP',c);
  var dos=SP.length>3,a=rowHTML(dos?SP.filter(function(g,i){return i%2===0}):SP),b=dos?rowHTML(SP.filter(function(g,i){return i%2===1})):'';
  $('#row1').hidden=!SP.length;$('#row2').hidden=!dos;
  if(row1){row1.set(a);row2.set(b)}else{$('#rowT1').innerHTML=a;$('#rowT2').innerHTML=b;row1=Loop($('#row1'),{speed:34});row2=Loop($('#row2'),{speed:-34})}
  /* lista fija para elegir sin perseguir una foto en movimiento */
  $('#whoL').innerHTML=SP.map(function(g,i){return '<button type="button" class="who-b" data-sp="'+i+'">'+(spPic(g,'s','')||'<i>'+ico('i-paw')+'</i>')+esc(g.t)+'</button>'}).join('')+'<button type="button" class="who-b who-n" data-sp-no><i>'+ico('i-info')+'</i>No sé qué es</button>';tope($('#whoL'),SP.length>18);
  if(FX>=0){if(SP.length)openFx(Math.min(FX,SP.length-1));else closeFx()}
}
var FX=-1,fxLast=null;
function lst(a,ic){return '<ul class="'+ic[1]+'">'+a.map(function(x){return '<li>'+ico(ic[0])+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul>'}
function fxHTML(g){return '<h2 id="fxT">'+esc(g.t)+'</h2>'+(g.sci?'<p class="fx-sci">'+esc(g.sci)+'</p>':'')+(g.k?'<p class="fx-k">'+esc(g.k)+'</p>':'')+(g.d?'<p class="fx-d">'+esc(g.d)+'</p>':'')+(g.do.length+g.dont.length?'<div class="fx-c">'+(g.do.length?'<div><h3>Haz esto</h3>'+lst(g.do,['i-check','yes'])+'</div>':'')+(g.dont.length?'<div><h3>No hagas esto</h3>'+lst(g.dont,['i-x','no'])+'</div>':'')+'</div>':'')+'<p class="fx-911">Si está herido o hay riesgo para personas, llama primero al <a href="tel:911">911</a>. En Guayaquil, si no es urgente, al <a href="tel:181">181</a>.</p>'}
function openFx(i,dir){var was=FX<0;FX=(i+SP.length)%SP.length;var g=SP[FX],im=$('#fxImg'),u=spImg(g);
  if(was)fxLast=document.activeElement;
  im.hidden=!u;if(u)im.src=u;im.alt=g.t+(g.sci?' ('+g.sci+')':'');im.style.objectPosition=g.pos;$('#fxCred').textContent=g.cred;$('#fxCred').hidden=!g.cred;
  $('#fxS').innerHTML=fxHTML(g);
  $('#fxS').scrollTop=0;
  if(was){$('#fx').hidden=false;document.body.classList.add('lock');$('#fxX').focus({preventScroll:true})}
  if(window.gsap&&!reduced){if(was)gsap.fromTo('.fx-box',{y:40,autoAlpha:0},{y:0,autoAlpha:1,duration:.5,ease:'power3.out'});
    gsap.fromTo(im,{scale:1.08},{scale:1,duration:.9,ease:'power3.out'});gsap.fromTo('#fxS > *',{y:14,autoAlpha:0},{y:0,autoAlpha:1,duration:.4,stagger:.035,ease:'power2.out',delay:was?.12:0})}}
function closeFx(){if(FX<0)return;FX=-1;$('#fx').hidden=true;document.body.classList.remove('lock');if(fxLast&&fxLast.focus)fxLast.focus({preventScroll:true})}
function aniIdx(id){return ANIS.map(function(a){return a.id}).indexOf(id)}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-sp]');if(b){openFx(+b.getAttribute('data-sp'));return}
  if(e.target.closest('[data-sp-no]')){openTool(-1,aniIdx('nose'));return}
  if(FX<0)return;
  var n=e.target.closest('[data-fx]');if(n){openFx(FX+ +n.getAttribute('data-fx'));return}
  if(e.target.closest('#fxRep')){var g=SP[FX];closeFx();openTool(-1,aniIdx(g.ani));T.sp=g.t;renderTool(false);return}
  if(e.target.closest('#fxX')||e.target===$('#fx'))closeFx()});
document.addEventListener('keydown',function(e){if(FX<0)return;if(e.key==='Escape')closeFx();if(e.key==='ArrowRight')openFx(FX+1);if(e.key==='ArrowLeft')openFx(FX-1);
  if(e.key==='Tab'){var els=$$('#fx button,#fx a').filter(function(x){return x.offsetParent!==null}),a=els[0],z=els[els.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
renderSP();

/* ---------- donar ----------
   Donar es general (todo el centro, eliges el destino). Apadrinar es por un paciente concreto. */
var CAUSES=[
 {t:'Alimenta una vida',v:'alimentar una vida',d:'Su ración diaria de comida y suplementos.',ph:'zarigueya'},
 {t:'Sana sus heridas',v:'sanar sus heridas',d:'Tratamientos, analgésicos y curaciones.',ph:'tamandua'},
 {t:'Construye su camino a la libertad',v:'construir su camino a la libertad',d:'Encierros amplios en Santa Elena, donde recupera fuerza.',ph:'mono'},
 {t:'Libera una vida',v:'liberar una vida',d:'Las últimas etapas antes de volver a su hábitat.',ph:'manglar'}
];
var DAMT={u:[10,25,50,100],m:[5,10,20,50]},YEAR=350000;
var D={c:0,fq:'u',a:0,other:''};
function damt(){var o=parseInt(D.other,10);return o>0?o:D.a}
function renderDon(){
  $('#causes').innerHTML=CAUSES.map(function(c,i){var p=PH[c.ph];return '<button class="cause" role="radio" aria-checked="'+(i===D.c)+'" data-cause="'+i+'"><img src="'+web(c.ph,'s')+'" alt="" loading="lazy" style="object-position:'+(p.pos||'50% 50%')+'"><span><b>'+esc(c.t)+'</b><small>'+esc(c.d)+'</small></span><i aria-hidden="true">'+ico('i-check')+'</i></button>'}).join('');
  $$('#donFreq [data-fq]').forEach(function(b){b.setAttribute('aria-checked',String(b.getAttribute('data-fq')===D.fq))});
  $('#amts2').innerHTML=DAMT[D.fq].map(function(a){return '<button role="radio" aria-checked="'+(!D.other&&a===D.a)+'" data-amt="'+a+'">$'+a+'</button>'}).join('');
  var a=damt(),c=CAUSES[D.c],min=Math.round(a/YEAR*525600);
  $('#donSum').classList.toggle('is-solo',!a);$('#donSum').innerHTML=a?'Con <b>$'+a+(D.fq==='m'?' al mes':'')+'</b> nos ayudas a <b>'+esc(c.v)+'</b>. Equivale a unos '+nf(min)+' minutos de cuidado para todo el centro.':'Cualquier monto ayuda.';
  $('#donGoT').textContent=a?'Donar $'+a+(D.fq==='m'?' al mes':'')+' por transferencia':'Ver cómo donar';
}
document.addEventListener('click',function(e){
  var c=e.target.closest('[data-cause]');if(c){D.c=+c.getAttribute('data-cause');renderDon();return}
  var f=e.target.closest('[data-fq]');if(f&&f.closest('#donFreq')){D.fq=f.getAttribute('data-fq');D.a=0;D.other='';$('#donOther').value='';renderDon();return}
  var a=e.target.closest('[data-amt]');if(a){D.a=+a.getAttribute('data-amt');D.other='';$('#donOther').value='';renderDon();return}
  var cp=e.target.closest('[data-copyv]');if(cp)copy(cp.getAttribute('data-copyv'),cp.getAttribute('data-copyv')+' copiado');
});
$('#donOther').addEventListener('input',function(){this.value=this.value.replace(/[^0-9]/g,'').slice(0,5);D.other=this.value;renderDon()});
function bancoHTML(){return '<dl>'+BANK.map(function(r){return '<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'<button class="cpy" type="button" data-copyv="'+esc(r[1])+'" aria-label="Copiar '+esc(r[0])+'">'+ico('i-copy')+'</button></dd></div>'}).join('')+'</dl><button class="bank-all" type="button" data-bank-all>'+ico('i-copy')+'Copiar todos los datos</button>'}
$('#donGo').addEventListener('click',function(){var b=$('#donBank');b.innerHTML='<p class="bank-h">Recibimos donaciones por transferencia bancaria.</p>'+bancoHTML()+'<p class="bank-n">Si quieres, envíanos el comprobante por <a href="'+WA.h+'?text='+encodeURIComponent('Hola, Sacha. Hice una donación y les envío el comprobante.')+'" target="_blank" rel="noopener">WhatsApp</a> y cuéntanos a qué la destinas.</p>';if(b.hidden){b.hidden=false;if(window.gsap&&!reduced)gsap.from(b,{height:0,autoAlpha:0,duration:.6,ease:'power3.out',clearProps:'height',onComplete:function(){if(window.ScrollTrigger)ScrollTrigger.refresh()}})}});
function setTab(t){$$('#atabs [data-at]').forEach(function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-at')===t))});var don=t==='don',show=don?$('#paneDon'):$('#panePad'),hide=don?$('#panePad'):$('#paneDon');moveInd('#atabs','i');if(!show.hidden)return;
  var done=function(){if(!don&&patLoop)patLoop.refill()};
  if(window.gsap&&!reduced){gsap.to(hide,{autoAlpha:0,y:-20,duration:.3,ease:'power2.in',onComplete:function(){hide.hidden=true;gsap.set(hide,{clearProps:'all'});show.hidden=false;done();gsap.fromTo(show,{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.6,ease:'power3.out'})}})}
  else{hide.hidden=true;show.hidden=false;done()}}
$('#atabs').addEventListener('click',function(e){var b=e.target.closest('[data-at]');if(b)setTab(b.getAttribute('data-at'))});
document.addEventListener('click',function(e){if(e.target.closest('[data-bank-all]'))copy(BANK.map(function(r){return r[0]+': '+r[1]}).join('\n'),'Datos copiados')});

/* ---------- apadrinar ---------- */
var PATS=[];
CT.def('pacientes',{lista:[
 {n:'Meg',sp:'Ocelote',foto:'assets/photos/web/ocelote-m.webp',pos:PH.ocelote.pos,story:'Llegó siendo cría, después de la quema de una plantación. Ahora aprende a cazar por su cuenta.'},
 {n:'Luna',sp:'Mona araña',foto:'assets/photos/web/mono2-m.webp',pos:PH.mono2.pos,story:'La mordió un caimán. Otra fundación la rescató y nos pidió ayuda para operarla.'},
 {n:'Kuri',sp:'Oso hormiguero',foto:'assets/photos/web/tamandua-m.webp',pos:'50% 70%',story:'Lo hirieron perros en la ciudad. Ya come solo y recupera fuerza para trepar.'},
 {n:'Nina',sp:'Búho',foto:'assets/video/final/p-buho.jpg',story:'Cayó del nido siendo polluela. Hoy practica el vuelo en un recinto amplio.'},
 {n:'Bruma',sp:'Perezosa de tres dedos',foto:'assets/video/final/p-perezosa.jpg',story:'La encontraron junto a una vía, con una fractura. Necesita reposo y controles veterinarios.'},
 {n:'Pepa',sp:'Zarigüeya',foto:'assets/photos/web/zarigueya-m.webp',pos:PH.zarigueya.pos,story:'Quedó huérfana tras un atropello. Crece junto a sus hermanos, con alimento y calor.'},
 {n:'Tito',sp:'Guacamayo',foto:'assets/video/final/p-guacamayo.jpg',story:'Lo decomisaron del tráfico con las alas cortadas. Necesita tiempo para que le vuelvan a crecer.'},
 {n:'Coco',sp:'Iguana verde',foto:'assets/photos/web/iguana-m.webp',pos:PH.iguana.pos,story:'La rescataron de un techo durante las lluvias. Se recupera con sol, alimento y espacio.'}
].map(function(x){x.pos=x.pos||'50% 30%';return x})},renderPats);
var PLANS=[{a:10,t:'Alimentación',d:'Ayuda con su comida.'},{a:20,t:'Atención médica',d:'Medicinas y controles.'},{a:50,t:'Rehabilitación',d:'Alimento, medicinas y cuidado diario.'}];
var AP={i:0,plan:1,other:'',name:'',tel:'',tried:false,ok:'',busy:false};
function apAmt(){var o=parseInt(AP.other,10);return o>0?o:PLANS[AP.plan].a}
function paPic(p,at){var u=med(p.foto);return u?'<img src="'+esc(u)+'" alt="" '+at+' style="object-position:'+p.pos+'">':''}
var patLoop=null;
function ptCard(p,i){return '<article class="loop-i pt"><button class="pt-f" data-ap="'+i+'" tabindex="-1" aria-hidden="true">'+paPic(p,'draggable="false" loading="lazy"')+'</button><div class="pt-b"><small>'+esc(p.sp)+'</small><h3>'+esc(p.n)+'</h3><p>'+esc(p.story)+'</p><button class="zbtn zbtn-ghost pt-go" data-ap="'+i+'"><span class="zbtn-t">Apadrinar a '+esc(p.n)+'</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></button></div></article>'}
function renderPats(){
  PATS=CT.now.pacientes.lista;
  var h=PATS.map(ptCard).join('');
  $('#patLoop').hidden=!PATS.length;if(patLoop)patLoop.set(h);else{$('#pat').innerHTML=h;patLoop=Loop($('#patLoop'),{speed:30})}
}
renderPats();
function renderAp(){
  var p=PATS[AP.i],a=apAmt(),el=$('#ap');$('#apDrT').textContent='Apadrina a '+p.n;
  if(AP.ok){el.innerHTML='<div class="ap-ok"><h3 id="apOk" tabindex="-1">Gracias, '+esc(AP.name.trim().split(/\s+/)[0])+'</h3><p>Para completar tu aporte de $'+a+' para <b>'+esc(p.n)+'</b>, haz una transferencia a esta cuenta.</p><div class="bank">'+bancoHTML()+'</div><p>Cuando la hagas, envíanos el comprobante.'+(AP.ok==='equipo'?' El equipo ya sabe que quieres apadrinar.':'')+'</p><p><a class="btn line" href="'+WA.h+'?text='+encodeURIComponent('Hola, Sacha. Soy '+AP.name.trim()+' y quiero apadrinar a '+p.n+' con $'+a+'. Les envío el comprobante.')+'" target="_blank" rel="noopener">'+ico('i-wa')+'Enviarlo por WhatsApp</a></p>'+(AP.ok==='equipo'?'':'<p class="ap-note">'+(AP.ok==='muestra'?'Vista previa: tu apadrinamiento ya aparece en la intranet, en «Mensajes».':AP.ok==='nadie'?'Vista previa: estos datos no le llegan a nadie. En la web de la fundación los recibe el equipo de Sacha.':'No pudimos avisar al equipo desde aquí: envíanos el comprobante por WhatsApp y lo sabremos.')+'</p>')+'<button class="zbtn" type="button" data-drclose><span class="zbtn-t">Volver a la web</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></button></div>';return}
  el.innerHTML='<div class="ap-h">'+paPic(p,'')+'<div><small>'+esc(p.sp)+'</small><b>'+esc(p.n)+'</b><p>'+esc(p.story)+'</p></div></div>'+
   '<p class="ap-k">¿Con cuánto quieres ayudar?</p><div class="ap-plans" role="radiogroup" aria-label="Monto del apadrinamiento">'+PLANS.map(function(x,i){return '<button role="radio" aria-checked="'+(!AP.other&&i===AP.plan)+'" data-plan="'+i+'"><b>$'+x.a+'</b><span>'+esc(x.t)+'</span><em>'+esc(x.d)+'</em></button>'}).join('')+'</div>'+
   '<label class="other ap-other"><span>Otro monto</span><input id="apOther" inputmode="numeric" placeholder="$" autocomplete="off" value="'+esc(AP.other)+'"></label>'+
   '<form id="apForm" novalidate><div class="fields">'+fld('apName','Tu nombre *','<input id="apName" autocomplete="name" value="'+esc(AP.name)+'">',AP.tried&&!AP.name.trim(),'Escribe tu nombre')+fld('apTel','Tu WhatsApp o teléfono *','<input id="apTel" type="tel" inputmode="tel" maxlength="30" autocomplete="tel" value="'+esc(AP.tel)+'">',AP.tried&&!validPhone(AP.tel),'Escribe un teléfono, por ejemplo 099 123 4567')+'</div><input class="t-web" id="apWeb" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">'+
   '<button class="zbtn ap-go" type="submit"'+(AP.busy?' disabled':'')+'><span class="zbtn-t">'+(AP.busy?'Enviando…':'Apadrinar a '+esc(p.n)+' con $'+a)+'</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></button><p class="ap-note">El apadrinamiento es simbólico: '+esc(p.n)+' sigue en el centro y no se puede visitar. Tu aporte ayuda a cubrir su cuidado. Tus datos solo los ve el equipo de Sacha.</p></form>';
}
function openAp(i){AP.i=i;AP.ok='';AP.tried=false;renderAp();openDr('apDr')}
document.addEventListener('input',function(e){if(e.target.id!=='apOther')return;var v=e.target.value.replace(/[^0-9]/g,'').slice(0,5);e.target.value=v;AP.other=v;$$('#ap [data-plan]').forEach(function(b){b.setAttribute('aria-checked',String(!v&&+b.getAttribute('data-plan')===AP.plan))});var t=$('#ap .ap-go .zbtn-t');if(t)t.textContent='Apadrinar a '+PATS[AP.i].n+' con $'+apAmt()});
document.addEventListener('click',function(e){var b=e.target.closest('[data-ap]');if(b){openAp(+b.getAttribute('data-ap'));return}var pl=e.target.closest('[data-plan]');if(pl){AP.name=($('#apName')||{}).value||AP.name;AP.tel=($('#apTel')||{}).value||AP.tel;AP.plan=+pl.getAttribute('data-plan');AP.other='';renderAp();var n=$('[data-plan="'+AP.plan+'"]');if(n)n.focus()}});
document.addEventListener('submit',async function(e){if(e.target.id!=='apForm')return;e.preventDefault();if(AP.busy)return;var p=PATS[AP.i],i=AP.i,web=$('#apWeb').value;AP.name=$('#apName').value;AP.tel=$('#apTel').value;AP.other=($('#apOther')||{}).value||AP.other;AP.tried=true;if(!AP.name.trim()||!validPhone(AP.tel)){renderAp();var bad=!AP.name.trim()?$('#apName'):$('#apTel');if(bad)bad.focus();return}
  AP.busy=true;renderAp();var ok;try{ok=await manda({tipo:'apadrina',paciente:p.n,especie:p.sp,monto:apAmt(),nombre:AP.name.trim(),tel:AP.tel.trim(),web:web})}catch(x){ok='no'}   /* sin conexión con el equipo, igual puede completar su aporte */
  AP.busy=false;if(AP.i!==i)return;AP.ok=ok;renderAp();var t=$('#apOk');if(t)t.focus({preventScroll:true});$('#apDr').scrollTop=0});

/* ---------- redes ---------- */
var SOC={instagram:'i-ig',tiktok:'i-tt',youtube:'i-yt',facebook:'i-fb'};
$('#zSoc').innerHTML=Object.keys(NETS).map(function(k){var n=NETS[k];return '<a href="'+(n.url||'#contacto')+'" data-follow="'+k+'" target="'+(n.url?'_blank':'_self')+'" rel="noopener" aria-label="'+n.name+'">'+ico(SOC[k])+'</a>'}).join('');

renderReels();renderVideos();renderDon();onScroll();
document.addEventListener('click',function(e){var b=e.target.closest('[data-loc]');if(!b)return;var k=b.getAttribute('data-loc');$$('#locMap [data-loc]').forEach(function(x){x.setAttribute('aria-selected',String(x.getAttribute('data-loc')===k))});if(b.classList.contains('loc-see')&&innerWidth<900)$('#locMap').scrollIntoView({behavior:'smooth',block:'center'});$$('#locMap .loc-layer').forEach(function(l){l.classList.toggle('is-on',l.getAttribute('data-layer')===k)})});
(function(){var m=$('#locMap');if(!m)return;if(!('IntersectionObserver' in window)){m.classList.add('in');return}var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){m.classList.add('in');o.disconnect()}},{threshold:.35});o.observe(m)})();
addEventListener('load',function(){layoutReels();moveInd('#ptabs','.ptabs-i');moveInd('#atabs','i')});
var rz2=0;addEventListener('resize',function(){clearTimeout(rz2);rz2=setTimeout(function(){moveInd('#ptabs','.ptabs-i');moveInd('#atabs','i')},150)});

/* ---------- barra de acción en celulares: aparece al pasar la portada (allí ya están los mismos botones) ---------- */
(function(){var b=$('#mbar'),on=null;function up(){var v=scrollY>innerHeight*.75;if(v!==on){on=v;b.classList.toggle('is-in',v)}}addEventListener('scroll',up,{passive:true});up()})();

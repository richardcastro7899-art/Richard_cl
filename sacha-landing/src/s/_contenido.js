/* ======================  CONTENIDO EDITABLE  ======================
   Cada sección editable declara aquí su contenido original con CT.def(). Si el equipo de Sacha la cambió desde
   la intranet (panel/editor.js), se usa lo guardado. Todo lo guardado pasa por CT.limpia antes de mostrarse. */
var CT={base:{},now:{},pinta:{},g:{},mem:{},IA:!!(window.claude&&window.claude.use),panel:!!window.SACHA_PANEL||/^#(?:panel|intranet)\b/.test(location.hash)};
/* última copia vista, para que la página abra directamente con tus cambios */
try{CT.mem=JSON.parse(localStorage.getItem('sacha-contenido'))||{}}catch(e){CT.mem={}}
var SECS=['animales','pacientes','videos','reels','prensa'];

/* referencias a archivos subidos: a:<id> (Claude) o una ruta dentro de assets/ */
function esRef(v){return typeof v==='string'&&v.indexOf('..')<0&&(/^a:[\w-]{8,80}$/.test(v)||/^assets\/[\w\/.-]+\.(webp|jpe?g|png|mp4|webm)$/i.test(v))}
function med(v){return !esRef(v)?'':v.charAt(1)===':'?'/_blob/'+v.slice(2):v}
function ytId(s){s=String(s||'').trim();var m=/^[\w-]{11}$/.exec(s)||/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(s);return m?m[1]||m[0]:''}
function igId(s){var m=/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]{5,40})/.exec(String(s||'').trim());return m?m[1]:''}

(function(){
  function tx(v,n){return typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):''}
  function pos(v){return /^\d{1,3}% \d{1,3}%$/.test(v)?v:'50% 50%'}
  function arr(v,n){return Array.isArray(v)?v.slice(0,n):[]}
  function lin(v){return arr(v,8).map(function(x){return tx(x,220)}).filter(Boolean)}
  function ob(x){return x&&typeof x==='object'?x:{}}
  /* el título y el texto de cada sección, y los nombres de las listas de videos, son parte del diseño: no se editan */
  function cab(c,b){return {titulo:b.titulo,texto:b.texto}}
  function vids(l){return arr(l,24).map(ob).map(function(x){return {id:ytId(x.id),t:tx(x.t,120)||'Video',foto:esRef(x.foto)?x.foto:''}}).filter(function(x){return x.id})}
  function clave(v){return /^[\w-]{1,40}$/.test(v)?v:''}
  CT.limpia={
    animales:function(c,b){return Object.assign(cab(c,b),{lista:arr(c.lista,60).map(ob).map(function(x){return {f:clave(x.f),t:tx(x.t,40),sci:tx(x.sci,60),k:tx(x.k,160),d:tx(x.d,420),do:lin(x.do),dont:lin(x.dont),ani:clave(x.ani)||'nose',pos:pos(x.pos),foto:esRef(x.foto)?x.foto:'',cred:tx(x.cred,120)}}).filter(function(x){return x.t})})},
    pacientes:function(c){return {lista:arr(c.lista,40).map(ob).map(function(x){return {n:tx(x.n,40),sp:tx(x.sp,40),story:tx(x.story,260),pos:pos(x.pos),foto:esRef(x.foto)?x.foto:''}}).filter(function(x){return x.n})}},
    videos:function(c,b){var G=arr(c.grupos,4).map(ob);return Object.assign(cab(c,b),{grupos:b.grupos.map(function(g,i){return {n:g.n,l:vids((G.filter(function(x){return x.n===g.n})[0]||G[i]||{}).l)}})})},
    reels:function(c,b){return Object.assign(cab(c,b),{lista:arr(c.lista,30).map(ob).map(function(x){var id=igId(x.url);return {id:id,url:id?'https://www.instagram.com/reel/'+id+'/':'',t:tx(x.t,90)||'Reel de Proyecto Sacha',foto:esRef(x.foto)?x.foto:'',vid:esRef(x.vid)?x.vid:'',solo:x.solo===true}}).filter(function(x){return x.id})})},
    prensa:function(c,b){return Object.assign(cab(c,b),{lista:arr(c.lista,200).map(ob).map(function(x){return {m:tx(x.m,40),t:tx(x.t,200),d:tx(x.d,300),f:/^\d{4}-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(x.f)?x.f:'',url:/^https?:\/\/[^\s"'<>]{4,600}$/i.test(x.url)?x.url:'',foto:esRef(x.foto)?x.foto:'',pos:pos(x.pos),pag:x.pag===true,l:x.l==='en'?'en':''}}).filter(function(x){return x.t&&x.m&&(x.url||x.pag&&x.foto)})})}
  };
})();
/* una sección dañada no vacía la web: se usa el contenido original */
CT.ok=function(k,c){return !!c&&Array.isArray(c[k==='videos'?'grupos':'lista'])};
CT.def=function(k,base,pinta){CT.base[k]=CT.limpia[k](base,base);CT.pinta[k]=pinta;CT.now[k]=CT.ok(k,CT.mem[k])?CT.limpia[k](CT.mem[k],CT.base[k]):CT.base[k];return CT.now[k]};
/* c vacío: vuelve al contenido original */
CT.set=function(k,c){var n=CT.ok(k,c)?CT.limpia[k](c,CT.base[k]):CT.base[k];if(JSON.stringify(n)===JSON.stringify(CT.now[k]))return;CT.now[k]=n;CT.pinta[k]();if(window.ScrollTrigger){clearTimeout(CT.rt);CT.rt=setTimeout(function(){ScrollTrigger.refresh()},250)}};
CT.texto=function(h,p,c){
  var t=$(h),x=$(p);if(t.getAttribute('data-ct')!==c.titulo){if(t.getAttribute('data-ct')!==null||t.textContent!==c.titulo){if(t._split){t._split.revert();if(t._split.kill)t._split.kill();t._split=null}t.textContent=c.titulo}t.setAttribute('data-ct',c.titulo)}
  if(x.textContent!==c.texto)x.textContent=c.texto;x.hidden=!c.texto};
/* portadas de YouTube que se piden en línea: si no hay una en alta, usa la normal; si está bloqueada, queda el fondo verde */
['load','error'].forEach(function(n){document.addEventListener(n,function(e){var i=e.target;if(!i||i.tagName!=='IMG'||!i.hasAttribute('data-yi'))return;if(n==='load'&&i.naturalWidth>120)return;if(/maxres/.test(i.src))i.src=i.src.replace('maxresdefault','hqdefault');else i.remove()},true)});

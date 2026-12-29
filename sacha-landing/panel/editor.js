/* ======================  LA INTRANET DE SACHA  ======================
   La página pública no la incluye: la agregan intranet.php (web publicada, con usuario y contraseña) o
   panel/intranet.js (dentro de Claude), solo para el equipo. Ocupa toda la pantalla y tiene su propio menú.
   En «Mensajes» se lee lo que envía la gente (enviar.php): lo que necesita al equipo va en «Por atender»;
   si la autoridad ya va por el animal, queda en «Para saber» y no suma avisos.
   Se editan los elementos (animales, pacientes, videos, reels y noticias); los títulos y textos de cada sección
   son parte del diseño de la web y no se tocan desde aquí. La vista previa usa las mismas piezas de la web. */
(function(){
  var S=window.__sacha,P=window.SACHA_PANEL||null,IN=!P&&S&&S.intranet;if(!S||S.panel)return;S.panel=1;
  var CT=S.CT,SECS=S.SECS,ANIS=S.ANIS,RB=S.RB,YB=S.YB,$=S.$,$$=S.$$,esc=S.esc,ico=S.ico,med=S.med,ytId=S.ytId,igId=S.igId,ytUrl=S.ytUrl,ytImg=S.ytImg,spImg=S.spImg,spPic=S.spPic,paPic=S.paPic;
  var H=document.documentElement,ed=null,vt=null,N=0,tituloWeb=document.title;
  var ED={d:{},sav:{},v:'inicio',sec:'animales',it:null,ms:null,m:null,mf:0,n:P&&P.n||0,dirty:false,fase:'',q:{},y:{}};
  var IR={animales:'galeria',pacientes:'ayuda',videos:'podcast',reels:'reels',prensa:'prensa'},LIM={animales:60,pacientes:40,videos:24,reels:30,prensa:200},INI=5;
  var T={
    animales:{n:'Animales',ic:'i-paw',u:'animal',mas:'Añadir animal',q:'Quitar este animal',s:'Animal sin nombre',ay:'Se ven en la sección «Conócelos».'},
    pacientes:{n:'Pacientes',ic:'i-heart',u:'paciente',mas:'Añadir paciente',q:'Quitar este paciente',s:'Paciente sin nombre',ay:'Se ven en la sección «Apadrina».'},
    videos:{n:'Videos',ic:'i-yt',u:'video',mas:'Añadir video',q:'Quitar este video',s:'Video sin título',ay:'Se reproducen dentro de la web con el reproductor de YouTube.'},
    reels:{n:'Reels',ic:'i-ig',u:'reel',mas:'Añadir reel',q:'Quitar este reel',s:'Reel sin título',ay:'Se ven en el carrusel vertical de la web.'},
    prensa:{n:'Noticias',ic:'i-doc',u:'noticia',f:1,mas:'Añadir noticia',q:'Quitar esta noticia',s:'Noticia sin titular',ay:'Las cinco primeras se ven en el inicio de la web. Las demás, en «Todas las noticias».'}};
  var NUEVO={animales:{f:'',t:'',sci:'',k:'',d:'',do:[],dont:[],ani:'nose',pos:'50% 50%',foto:'',cred:''},pacientes:{n:'',sp:'',story:'',pos:'50% 50%',foto:''},videos:{id:'',t:'',foto:''},reels:{url:'',t:'',foto:'',vid:'',solo:false},prensa:{m:'',t:'',d:'',f:'',url:'',foto:'',pos:'50% 50%',pag:false,l:''}};
  function cp(x){return JSON.parse(JSON.stringify(x))}
  function js(x){return JSON.stringify(x===undefined?null:x)}
  function llano(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
  function borrador(v){try{if(v===undefined)return JSON.parse(sessionStorage.getItem('sacha-borrador'));if(v===null)sessionStorage.removeItem('sacha-borrador');else sessionStorage.setItem('sacha-borrador',js(v))}catch(e){return null}}

  /* ---------- dónde se guarda: en la web publicada, intranet.php; en Claude, la base de datos de la página ---------- */
  async function pide(a,o){var r;try{r=await fetch(P.url+'?a='+a,Object.assign({credentials:'same-origin',cache:'no-store'},o,{headers:Object.assign({'X-Token':P.token},o&&o.headers)}))}catch(e){throw {t:'No hay conexión. Revisa tu internet y vuelve a intentarlo.'}}
    var j={};try{j=await r.json()}catch(e){}if(!r.ok)throw {t:j.error||'El servidor no respondió bien. Vuelve a intentarlo en un momento.',salio:r.status===401};return j}
  function escribe(k,c){
    if(P)return pide('guardar',{method:'POST',headers:{'Content-Type':'application/json'},body:js({k:k,c:c,antes:ED.sav[k]||null})});
    var r=CT.db.doc('sitio/'+k);return c?r.set({c:c}):r.delete()}
  async function sube(blob,av){
    if(!P){if(!S.assets)throw {t:'En esta vista no se pueden subir archivos.'};return 'a:'+(await S.assets.upload(blob,{type:blob.type})).id}
    var id=Array.from(crypto.getRandomValues(new Uint8Array(12)),function(x){return ('0'+x.toString(16)).slice(-2)}).join(''),T=blob.size,M=1048576,r,f;
    for(var d=0;d<T;d+=M){f=new FormData();f.append('id',id);f.append('desde',d);f.append('total',T);f.append('parte',blob.slice(d,d+M),'parte');r=await pide('subir',{method:'POST',body:f});if(av)av(Math.min(99,Math.round((d+M)/T*100)))}
    return r.ref}

  /* ---------- fotos y videos ---------- */
  function aBlob(c,t){return new Promise(function(ok){c.toBlob(ok,t,.85)})}
  async function lienzo(img,w,h,W,H,max){  /* W y H: recorta a esa medida; sin ellos, conserva la proporción */
    var c=document.createElement('canvas'),e,x;if(W){e=Math.max(W/w,H/h)}else{e=Math.min(1,(max||1600)/Math.max(w,h));W=Math.round(w*e);H=Math.round(h*e)}
    c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';x.drawImage(img,(W-w*e)/2,(H-h*e)/2,w*e,h*e);
    var b=await aBlob(c,'image/webp');return b&&b.type==='image/webp'?b:await aBlob(c,'image/jpeg')}
  async function foto(f,max){var b;try{b=await createImageBitmap(f)}catch(e){throw new Error('No se pudo abrir esta foto. Guárdala como JPG o PNG y vuelve a intentarlo.')}var r=await lienzo(b,b.width,b.height,0,0,max);r.chica=Math.max(b.width,b.height)<900;return r}
  function cuadro(f){return new Promise(function(ok,no){var v=document.createElement('video'),u=URL.createObjectURL(f);v.muted=true;v.playsInline=true;v.preload='auto';v.onloadeddata=function(){v.currentTime=Math.min(.6,(v.duration||1)/3)};v.onseeked=function(){lienzo(v,v.videoWidth,v.videoHeight,540,960).then(ok,no)};v.onerror=function(){no(new Error('No se pudo abrir este video. Usa un archivo MP4.'))};v.src=u})}

  /* ---------- acceso a las listas; cada elemento lleva una clave para volver a él aunque cambie de lugar ---------- */
  function listas(d,s){return s==='videos'?d.videos.grupos.map(function(g){return g.l}):[d[s].lista]}
  function lista(g){return listas(ED.d,ED.sec)[g||0]}
  function item(){return ED.it&&lista(ED.it.g)[ED.it.i]}
  function busca(s,k){var r=null;listas(ED.d,s).forEach(function(L,g){L.forEach(function(x,i){if(x._k===k)r={g:g,i:i}})});return r}
  function cuantos(s){return listas(ED.d,s).reduce(function(a,L){return a+L.length},0)}
  function abreDatos(){var antes=ED.d;ED.d={};SECS.forEach(function(s){ED.d[s]=cp(CT.now[s]);var A=antes[s]?listas(antes,s):[];listas(ED.d,s).forEach(function(L,g){var B=A[g]&&A[g].length===L.length?A[g]:null;L.forEach(function(x,i){x._k=B&&B[i]._k||++N})})})}
  function nombre(s,x){return (s==='pacientes'?x.n:x.t)||T[s].s}
  function falta(s,x){if(s==='prensa')return !(x.t||'').trim()?'Falta el titular':!(x.m||'').trim()?'Falta el medio':x.pag&&!x.foto?'Falta la imagen':!x.pag&&!x.url?'Falta el enlace':!x.foto?'Falta la foto':'';if(s==='animales'&&!(x.t||'').trim()||s==='pacientes'&&!(x.n||'').trim())return 'Falta el nombre';if(s==='videos'&&!x.id||s==='reels'&&!igId(x.url))return 'Falta el enlace';if((s==='videos'||s==='reels')&&!(x.t||'').trim())return 'Falta el título';return ''}
  function mini(s,x){if(s==='animales')return spPic(x,'s','');if(s==='pacientes')return paPic(x,'');if(s==='videos')return x.id?ytImg(x):'';if(s==='prensa')return x.foto?'<img src="'+esc(med(x.foto))+'" alt="" loading="lazy" style="object-position:'+esc(x.pos||'50% 50%')+'">':'<i class="ed-pz">'+esc((x.m||'?').trim().replace(/^(El|La) /,'').charAt(0))+'</i>';var id=igId(x.url),u=med(x.foto)||(RB[id]||{}).img;return u?'<img src="'+esc(u)+'" alt="" loading="lazy">':''}
  function limpio(s,x){var c=CT.limpia[s](s==='videos'?{grupos:[{n:CT.base.videos.grupos[0].n,l:[x]}]}:{lista:[x]},CT.base[s]);return (s==='videos'?c.grupos[0].l:c.lista)[0]}

  /* ---------- cambios: se ven en la vista previa y se guardan con un solo botón ---------- */
  function cambio(){ED.dirty=true;ED.fase='';var x=item();if(x)delete x._n;pie();clearTimeout(ED.t);ED.t=setTimeout(function(){previa();borrador(ED.d)},140)}
  function suelta(){var x=item();if(x&&x._n){lista(ED.it.g).splice(ED.it.i,1);ED.it=null}}   /* uno nuevo que quedó en blanco no se conserva */

  function boton(t,at,cls){return '<button type="button" class="ed-b1 '+(cls||'')+'" '+at+'>'+t+'</button>'}
  function campo(k,l,v,o){o=o||{};var id='ed-'+k,ay=o.ay?'<small id="'+id+'-a">'+o.ay+'</small>':'',at=' id="'+id+'" data-ed-k="'+k+'"'+(o.max?' maxlength="'+o.max+'"':'')+(o.ay?' aria-describedby="'+id+'-a"':'');
    return '<div class="ed-c'+(o.corto?' is-corto':'')+'"><label for="'+id+'">'+l+'</label>'+(o.area?'<textarea rows="'+o.area+'"'+at+'>'+esc(v||'')+'</textarea>':o.op?'<select'+at+'>'+o.op.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>':'<input type="'+(o.tipo||'text')+'" autocomplete="off"'+at+(o.ph?' placeholder="'+o.ph+'"':'')+' value="'+esc(v||'')+'">')+ay+'<p class="ed-e" hidden></p></div>'}
  function archivo(k,t,ac){return '<label class="ed-b1 ed-up">'+t+'<input type="file" accept="'+ac+'" data-ed-file="'+k+'"></label>'}
  function zona(k,t,cuerpo,nota,botones){return '<div class="ed-ph" data-ed-drop="'+k+'"><p class="ed-lb">'+t+'</p>'+cuerpo+(nota?'<p>'+nota+'</p>':'')+'<div class="ed-a">'+botones+'</div><p class="ed-e" hidden></p></div>'}
  function encuadre(u,x){return '<div class="ed-fr"><button type="button" class="ed-fo" id="edFo" aria-label="Elegir qué parte de la foto se ve siempre. Usa las flechas"><img src="'+esc(u)+'" alt="" draggable="false"><i style="left:'+x.pos.split(' ')[0]+';top:'+x.pos.split(' ')[1]+'"></i></button></div>'}
  var TOCA='Toca la parte de la foto que siempre debe verse.';

  /* ---------- inicio ---------- */
  function vInicio(){
    return '<header class="ed-ti"><h1 tabindex="-1" id="edH">Hola'+((P||IN||{}).nombre?', '+esc((P||IN).nombre):'')+'</h1><p>¿Qué quieres hacer hoy?</p></header>'+pend()+'<ul class="ed-ca">'+SECS.map(function(s){var L=[].concat.apply([],listas(ED.d,s)),n=L.length;
      return '<li class="is-'+s+'"><button type="button" class="ed-co" data-ed-ir="'+s+'"><span class="ed-cf" aria-hidden="true">'+L.slice(0,s==='videos'?2:3).map(function(x){return '<span class="ed-m">'+mini(s,x)+'</span>'}).join('')+'</span><b>'+T[s].n+'</b><small>'+(n===1?'1 '+T[s].u:n+' '+T[s].n.toLowerCase())+'</small></button>'+boton(ico('i-plus')+T[s].mas,'data-ed-mas="0" data-ed-en="'+s+'"','ed-cm')+'</li>'}).join('')+'</ul>'+
      '<details class="ed-d" data-ed-cop'+(ED.copA?' open':'')+'><summary>Volver a una versión anterior</summary><div id="edCop">'+vCopias()+'</div></details>'+
      (!P&&Object.keys(ED.sav).length?'<details class="ed-d"><summary>Llevar los cambios a la web de la fundación</summary><p>Lo que guardas aquí se ve en este enlace de Claude. Para pasarlo a la web de la fundación, descarga este archivo y descomprímelo dentro de la carpeta del sitio.</p>'+boton('Descargar los cambios','data-ed-zip')+'</details>':'')}

  /* ---------- versiones anteriores: cómo estaba la web antes de cada cambio ---------- */
  function vCopias(){var L=ED.cop;if(!L)return '<p>Cargando…</p>';
    return (ED.copE?'<p class="ed-av ed-fa" role="alert">'+esc(ED.copE)+'</p>':'')+(L.length?'<p>Cada vez que alguien guarda, se conserva cómo estaba la web. Si algo salió mal, recupérala.</p><ul class="ed-cop">'+L.map(function(c){return '<li><span><b>'+hace(c.f)+'</b><small>Antes '+(c.k[0]==='todo'?'de que '+esc(c.n)+' recuperara otra versión':'del cambio de '+esc(c.n)+' en '+junta(c.k.map(function(k){return (T[k]||{n:k}).n.toLowerCase()})))+'</small></span>'+boton('Recuperar','data-ed-rec="'+esc(c.id)+'"')+'</li>'}).join('')+'</ul>':'<p>Todavía no hay versiones guardadas. Aparecerán aquí después del primer cambio.</p>')}
  function junta(a){return a.length>1?a.slice(0,-1).join(', ')+' y '+a[a.length-1]:a[0]||'la web'}
  async function copias(id){var f=null;ED.copE='';try{if(P){if(id){f=new FormData();f.append('id',id)}ED.cop=(await pide('copias',f?{method:'POST',body:f}:{})).copias}else{var d=IN.copias(id);ED.cop=d.copias;if(id){for(var i=0;i<SECS.length;i++)await escribe(SECS[i],d.d[SECS[i]]||null);ED.sav=cp(d.d);CT.aplica(ED.sav);abreDatos()}}
      if(id&&P){try{sessionStorage.setItem('sacha-aviso','Listo: la web volvió a esa versión.')}catch(e){}ED.dirty=false;borrador(null);location.reload();return}
      if(id)S.toast('Listo: la web volvió a esa versión.')}
    catch(e){ED.cop=ED.cop||[];ED.copE=e.t||'No se pudo recuperar esa versión. Vuelve a intentarlo.'}
    if(ED.v==='inicio')id?pinta():$('#edCop')&&($('#edCop').innerHTML=vCopias())}

  /* ---------- mensajes: lo que envía la gente desde la web ---------- */
  function hace(t){var d=new Date(t*1000),h=new Date(),s=(h-d)/1000,hm=d.toLocaleTimeString('es-EC',{hour:'numeric',minute:'2-digit'}),a=new Date(h);a.setDate(a.getDate()-1);
    return s<90?'Hace un momento':s<3600?'Hace '+Math.round(s/60)+' minutos':d.toDateString()===h.toDateString()?'Hoy, '+hm:d.toDateString()===a.toDateString()?'Ayer, '+hm:d.toLocaleDateString('es-EC',{day:'numeric',month:'long',year:d.getFullYear()===h.getFullYear()?undefined:'numeric'})+', '+hm}
  var AUT={van:'Ya van a venir',nocontestan:'No contestan',nopueden:'No pueden ir'};
  function info(m){return !m.ok&&m.aut==='van'}
  function mT(m){return m.tipo==='reporte'?m.situacion||'Animal encontrado':'Apadrinar a '+m.paciente}
  function mS(m){return m.tipo==='reporte'?[m.animal,m.lugar||'ubicación en el mapa']:['$'+m.monto,m.nombre]}
  function mF(m){return m.foto===true?P.url+'?a=foto&id='+m.id:m.foto||''}
  function mFila(m){var u=mF(m);return '<li class="ed-ms'+(m.ok?' is-ok':'')+'"><button type="button" class="ed-o" data-ed-msj="'+esc(m.id)+'"><span class="ed-m">'+(u?'<img src="'+esc(u)+'" alt="" loading="lazy">':ico(m.tipo==='reporte'?'i-alert':'i-heart'))+'</span><span class="ed-n"><b>'+esc(mT(m))+'</b><small>'+esc(mS(m).filter(Boolean).join(', '))+'</small><small>'+(AUT[m.aut]?'911 o 181: '+AUT[m.aut].toLowerCase()+'. ':'')+hace(m.f)+'</small></span>'+ico('i-right')+'</button></li>'}
  function porVer(){return (ED.ms||[]).filter(function(m){return !m.ok&&!info(m)})}
  function pend(){var L=porVer();if(!ED.ms&&ED.n)return '<section class="ed-pe" aria-busy="true"><div class="ed-grh"><h2>'+(ED.n===1?'1 mensaje por atender':ED.n+' mensajes por atender')+'</h2></div><ul class="ed-l">'+'<li class="ed-ms"><span class="ed-o">Cargando…</span></li>'.repeat(Math.min(2,ED.n))+'</ul></section>';
    return L.length?'<section class="ed-pe"><div class="ed-grh"><h2>'+(L.length===1?'1 mensaje por atender':L.length+' mensajes por atender')+'</h2>'+(L.length>2?boton('Ver todos','data-ed-ir="mensajes"'):'')+'</div><ul class="ed-l">'+L.slice(0,2).map(mFila).join('')+'</ul></section>':''}
  function msj(){return ED.m&&(ED.ms||[]).filter(function(m){return m.id===ED.m})[0]}
  function vMensajes(){
    var L=ED.ms,m=msj(),n=porVer().length,err=ED.msE?'<p class="ed-av ed-fa" role="alert">'+esc(ED.msE)+'</p>':'';
    if(m)return vMsj(m,err);
    var h='<header class="ed-ti"><h1 tabindex="-1" id="edH">Mensajes</h1><p>La web pide llamar primero al 911 o al 181. Aquí llega lo que ellos no pudieron resolver, y los apadrinamientos.</p></header>'+err;
    if(IN)h+='<p class="ed-av">Tres de estos mensajes son ejemplos. Si envías un mensaje desde la web pública de esta vista previa, aparecerá aquí.</p>';
    if(!L)return h+(ED.msE?'':'<p class="ed-va">Cargando…</p>');
    var G=[porVer(),L.filter(info),L.filter(function(x){return x.ok})],F=G[ED.mf];
    return h+'<div class="ed-tabs" role="group" aria-label="Qué mensajes ver">'+['Por atender','Para saber','Atendidos'].map(function(t,i){return '<button type="button" data-ed-mf="'+i+'" aria-pressed="'+(ED.mf===i)+'">'+t+' <span>'+G[i].length+'</span></button>'}).join('')+'</div>'+(ED.mf===1&&F.length?'<p class="ed-nota">La autoridad ya va por estos animales. No tienes que hacer nada.</p>':'')+(F.length?'<ul class="ed-l">'+F.map(mFila).join('')+'</ul>':'<p class="ed-va">'+(ED.mf===2?'Aquí quedan los mensajes que marques como atendidos.':ED.mf?'Aquí verás los casos en los que la autoridad ya va por el animal.':L.length?'Todo atendido. Cuando llegue otro mensaje, lo verás aquí.':'Todavía no llega ninguno. Aparecerán aquí apenas alguien escriba o quiera apadrinar.')+'</p>')}
  function wa(t){var d=t.replace(/\D/g,'');return /^09\d{8}$/.test(d)?'593'+d.slice(1):/^9\d{8}$/.test(d)?'593'+d:d.length>=10?d.replace(/^00/,''):''}
  function vMsj(m,err){
    var R=m.tipo==='reporte',u=mF(m),w=m.tel&&wa(m.tel),hola='Hola, '+m.nombre.split(' ')[0]+'. Somos Proyecto Sacha. '+(R?'Leímos tu mensaje sobre el animal que encontraste.':'Gracias por querer apadrinar a '+m.paciente+'.'),mapa=R&&(m.gps||m.lugar),fila=function(k,v){return v?'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>':''},cop=function(v,l){return '<button type="button" class="ed-b1 ed-q" data-ed-cp="'+esc(v)+'">'+l+'</button>'};
    return '<button type="button" class="ed-v" data-ed-vuelve>'+ico('i-left')+'Mensajes</button><header class="ed-ti"><h1 tabindex="-1" id="edH">'+esc(mT(m))+'</h1><p>'+hace(m.f)+(m.ok?'. Atendido':'')+'</p></header>'+err+
    '<div class="ed-fo1 ed-mj'+(u?' con-foto':'')+'"><div><dl>'+(R?fila('911 o 181',AUT[m.aut]||'')+fila('Animal',esc(m.animal))+fila('Lugar',esc(m.lugar)+(mapa?(m.lugar?'<br>':'')+'<a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.gps||m.lugar+', Ecuador')+'" target="_blank" rel="noopener">'+(m.gps?'Ver el punto exacto en el mapa':'Buscar en el mapa')+'</a>':''))+fila('Lo que cuenta',esc(m.detalle||'').replace(/\n/g,'<br>'))+fila('Persona',esc(m.nombre))+fila('Teléfono',esc(m.tel)):
      fila('Paciente',esc(m.paciente)+(m.especie?', '+esc(m.especie):''))+fila('Aporte','$'+esc(m.monto))+fila('Persona',esc(m.nombre))+fila('Teléfono',esc(m.tel||''))+fila('Correo',esc(m.correo||'')))+'</dl>'+(info(m)?'<p class="ed-nota">La autoridad ya va por el animal. No tienes que hacer nada.</p>':'')+
      '<div class="ed-a">'+(m.tel?(w?'<a class="ed-b1'+(info(m)?'':' is-ok')+'" href="https://wa.me/'+w+'?text='+encodeURIComponent(hola)+'" target="_blank" rel="noopener">'+ico('i-wa')+'Responder por WhatsApp</a>':'')+'<a class="ed-b1" href="tel:'+esc(m.tel.replace(/[^\d+]/g,''))+'">'+ico('i-phone')+'Llamar</a>'+cop(m.tel,'Copiar teléfono'):'<a class="ed-b1" href="mailto:'+esc(m.correo)+'">'+ico('i-mail')+'Escribir correo</a>'+cop(m.correo,'Copiar correo'))+'</div>'+(R?'':'<p class="ed-nota">El aporte llega por transferencia: revisa el comprobante antes de marcarlo como atendido.</p>')+'</div>'+
      (u?'<a class="ed-mf" href="'+esc(u)+'" target="_blank" rel="noopener"><img src="'+esc(u)+'" alt="Foto que envió '+esc(m.nombre)+'"></a>':'')+
      '<div class="ed-z">'+(m.ok?boton('Volver a «Por atender»','data-ed-mq="abre"'):boton(ico('i-check')+'Marcar como atendido','data-ed-mq="listo"','is-ok'))+boton('Borrar','data-ed-mq="borra"','ed-q ed-rojo')+'</div></div>'}
  async function mensajes(d){
    try{var r,f=null;if(P){if(d){f=new FormData();for(var k in d)f.append(k,d[k])}r=await pide('mensajes',f?{method:'POST',body:f}:{})}else r=IN.mensajes(d);ED.ms=r.mensajes;ED.msE=''}
    catch(e){ED.msE=e.t||'No se pudieron abrir los mensajes. Vuelve a intentarlo.';if(e.salio){ED.salio=true;ED.fase='error:'+e.t}}
    cuenta(porVer().length);if(ED.v==='mensajes'||ED.v==='inicio')pinta()}
  function cuenta(n){ED.n=n;if(!ed)return;$$('[data-ed-n]',ed).forEach(function(b){b.hidden=!n;b.textContent=n>99?'99+':n;b.setAttribute('aria-label',n+(n===1?' mensaje por atender':' mensajes por atender'))})}

  /* ---------- lista de una sección ---------- */
  function sub(s,x){return s==='animales'?x.sci:s==='pacientes'?x.sp:s==='prensa'?[x.m,S.prFecha(x.f||'')].filter(Boolean).join(', '):''}
  function filas(L,g){var s=ED.sec;return '<ol class="ed-l is-'+s+'" data-ed-g="'+g+'">'+L.map(function(x){var f=falta(s,x),b=sub(s,x),n=esc(nombre(s,x));return '<li class="ed-r"><button type="button" class="ed-g" aria-label="Mover '+n+'. Usa las flechas arriba y abajo"><i></i></button><button type="button" class="ed-o" data-ed-abre="'+x._k+'"><span class="ed-m">'+mini(s,x)+'</span><span class="ed-n"><b>'+n+'</b>'+(f?'<small class="ed-fa">'+f+'</small>':b?'<small>'+esc(b)+'</small>':'')+'</span>'+ico('i-right')+'</button></li>'}).join('')+'</ol>'}
  function mas(g){var s=ED.sec,lleno=lista(g).length>=LIM[s];return boton(ico('i-plus')+T[s].mas,'data-ed-mas="'+g+'"'+(lleno?' disabled':''),'is-ok')+(lleno?'<p class="ed-lim">Ya hay '+LIM[s]+'. Quita alguno para añadir otro.</p>':'')}
  function vLista(){
    var s=ED.sec,n=cuantos(s),v=s==='videos',h='<header class="ed-ti is-fila"><div><h1 tabindex="-1" id="edH">'+T[s].n+'</h1><p>'+T[s].ay+(n>1?' Arrastra desde los puntos para cambiar el orden.':'')+'</p></div>'+(v?'':mas(0))+'</header>';
    if(n>8)h+='<label class="ed-bu">'+ico('i-search')+'<span class="sr-only">Buscar en la lista</span><input type="search" data-ed-busca placeholder="Buscar" autocomplete="off" value="'+esc(ED.q[s]||'')+'"></label>';
    if(v)h+=ED.d.videos.grupos.map(function(g,i){return '<section class="ed-gr"><div class="ed-grh"><h2>'+esc(g.n.trim())+'</h2>'+mas(i)+'</div>'+(g.l.length?filas(g.l,i):'<p class="ed-va">Todavía no hay videos en esta lista.</p>')+'</section>'}).join('');
    else h+=(s==='prensa'&&n>INI?'<p class="ed-sep">En el inicio de la web</p>':'')+(n?filas(ED.d[s].lista,0):'<p class="ed-va">Todavía no hay '+T[s].n.toLowerCase()+'. '+(T[s].f?'Añade la primera':'Añade el primero')+' con el botón de arriba.</p>');
    return h+'<p class="ed-va" id="edNada" hidden>No hay resultados con esa búsqueda.</p>'}
  function filtra(){var i=$('[data-ed-busca]',ed);if(!i)return;var q=llano(i.value).trim(),n=0;ED.q[ED.sec]=i.value;$$('.ed-r',ed).forEach(function(r){var si=llano(r.textContent).indexOf(q)>=0;r.hidden=!si;n+=si});ed.classList.toggle('is-filtra',!!q);$('#edNada').hidden=!!n}

  /* ---------- ficha de un elemento ---------- */
  function vFicha(){
    var s=ED.sec,x=item(),h='',u,orig;
    if(s==='animales'){u=spImg(x,'');orig=x.foto&&x.f;
      h+=zona('foto','Foto',u?encuadre(u,x):'',u?TOCA:'Todavía no tiene foto.',archivo('foto',u?'Cambiar foto':'Subir foto','image/*')+(orig?boton('Volver a la foto original','data-ed-fo0','ed-q'):''))+
      '<div class="ed-2">'+campo('t','Nombre',x.t,{max:40})+campo('sci','Nombre científico',x.sci,{max:60})+'</div>'+campo('k','Frase destacada',x.k,{area:2,max:160})+campo('d','Descripción',x.d,{area:4,max:420})+'<div class="ed-2">'+campo('do','Haz esto',(x.do||[]).join('\n'),{area:5,ay:'Escribe un consejo en cada línea.'})+campo('dont','No hagas esto',(x.dont||[]).join('\n'),{area:5,ay:'Escribe un consejo en cada línea.'})+'</div><div class="ed-2">'+campo('ani','Tipo de animal',x.ani,{op:ANIS.map(function(a){return [a.id,a.title]}),ay:'Se usa en el botón «Encontré uno así».'})+campo('cred','Crédito de la foto',x.cred,{max:120,ay:'Por ejemplo, «Foto: Proyecto Sacha». Puede quedar vacío.'})+'</div>'}
    if(s==='pacientes'){u=med(x.foto);
      h+=zona('foto','Foto',u?encuadre(u,x):'',u?TOCA:'Todavía no tiene foto.',archivo('foto',u?'Cambiar foto':'Subir foto','image/*'))+'<div class="ed-2">'+campo('n','Nombre',x.n,{max:40})+campo('sp','Especie',x.sp,{max:40})+'</div>'+campo('story','Historia',x.story,{area:4,max:260})}
    if(s==='videos')h+=campo('enlace','Enlace del video en YouTube',x._r!==undefined?x._r:x.id?ytUrl(x):'',{tipo:'url',ph:'https://www.youtube.com/watch?v=…'})+aviso(x)+campo('t','Título',x.t,{max:120})+(ED.d.videos.grupos.length>1?campo('grupo','Lista',ED.it.g,{op:ED.d.videos.grupos.map(function(g,i){return [i,g.n.trim()]})}):'')+
      zona('foto','Portada','',!P&&!x.foto&&x.id&&!YB[x.id]?'Dentro de Claude no se puede traer la portada de YouTube: súbela aquí. En la web de la fundación aparece sola.':x.foto?'Estás usando una portada propia.':'Se usa la portada que tiene el video en YouTube.',archivo('foto',x.foto?'Cambiar portada':'Subir otra portada','image/*')+(x.foto?boton('Usar la de YouTube','data-ed-fo0','ed-q'):''));
    if(s==='reels'){var id=igId(x.url),b=RB[id]||{},im=med(x.foto)||b.img,v=med(x.vid)||b.vid;
      h+=campo('enlace','Enlace del reel en Instagram',x._r!==undefined?x._r:x.url,{tipo:'url',ph:'https://www.instagram.com/reel/…'})+aviso(x)+campo('t','Título',x.t,{max:90})+'<div class="ed-2">'+
      zona('vid','Video',v?'<div class="ed-fr is-v"><video src="'+esc(v)+'" muted loop autoplay playsinline></video></div>':'',v?'Se mueve en el carrusel y se abre al tocarlo.':x.solo?'Este reel usa música comercial e Instagram no deja verlo fuera de su app. Sube el archivo original (MP4 vertical, hasta 30 MB) para que se vea en la web.':'Sube el archivo original (MP4 vertical, hasta 30 MB) para que se mueva. Sin él se muestra solo la portada.',archivo('vid',v?'Cambiar video':'Subir video','video/mp4,video/webm')+(x.vid?boton('Quitar el video','data-ed-vi0','ed-q'):''))+
      zona('foto','Portada',im?'<div class="ed-fr is-v"><img src="'+esc(im)+'" alt=""></div>':'',im?'Se ve antes de que cargue el video.':'Una foto vertical.',archivo('foto',im?'Cambiar portada':'Subir portada','image/*')+(x.foto&&b.img?boton('Volver a la portada original','data-ed-fo0','ed-q'):''))+'</div>'}
    if(s==='prensa'){u=med(x.foto);
      h+=campo('pag','¿Qué vas a mostrar?',x.pag?'1':'',{op:[['','Una nota publicada en internet'],['1','Una portada o un boletín escaneado']]})+
      campo('enlace',x.pag?'Enlace de la nota (opcional)':'Enlace de la nota',x._r!==undefined?x._r:x.url,{tipo:'url',ph:'https://www.expreso.ec/…'})+aviso(x)+campo('t','Titular',x.t,{area:2,max:200,ay:'Cópialo tal como lo publicó el medio.'})+'<div class="ed-2">'+campo('m','Medio',x.m,{max:40,ay:'Por ejemplo, «El Universo».'})+campo('f','Fecha de publicación',x.f,{tipo:'date'})+'</div>'+
      zona('foto',x.pag?'Imagen de la portada':'Foto',u?(x.pag?'<div class="ed-fr is-pg"><img src="'+esc(u)+'" alt=""></div>':encuadre(u,x)):'',x.pag?'Una foto o un escaneo de la página completa, en JPG o PNG. Si la tienes en PDF, guárdala antes como imagen.':u?TOCA+' La web le da el acabado de periódico impreso.':'La web le da el acabado de periódico impreso. Usa una foto de Sacha o una que el medio les haya autorizado.',archivo('foto',u?'Cambiar imagen':'Subir imagen','image/*'))+
      (x.pag?'':campo('d','Entrada (opcional)',x.d,{area:3,max:300,ay:'Se ve cuando la noticia está en primer lugar.'}))}
    return '<button type="button" class="ed-v" data-ed-vuelve>'+ico('i-left')+T[s].n+'</button><header class="ed-ti"><h1 tabindex="-1" id="edH">'+esc(x._n?T[s].mas:nombre(s,x))+'</h1></header><div class="ed-fi"><div class="ed-fo1">'+h+'<div class="ed-z" id="edZ"></div></div><aside class="ed-pv" aria-label="Vista previa"><p class="ed-lb">Así se verá en la web</p><div class="ed-pvc is-'+s+'" id="edPv" inert></div><p id="edPl"></p></aside></div>'}

  /* la vista previa usa las mismas tarjetas y estilos de la web */
  function previa(){
    var c=$('#edPv',ed);if(!c||!item())return;var s=ED.sec,x=item(),y=cp(x),i=ED.it.i,h='',d='',u;
    if(s==='animales'){y.t=y.t.trim()||'Nombre';y=limpio(s,y);u=spImg(y);h='<div class="ph-b">'+spPic(y,'','')+'<span class="ph-cap">'+esc(y.t)+'</span></div><div class="fx-box">'+(u?'<div class="fx-img"><img src="'+esc(u)+'" alt="" style="object-position:'+y.pos+'">'+(y.cred?'<small>'+esc(y.cred)+'</small>':'')+'</div>':'')+'<div class="fx-s">'+S.fxHTML(y).replace(' id="fxT"','')+'</div></div>';d='Arriba, su foto en la galería. Abajo, la ficha que se abre al tocarla.'}
    if(s==='pacientes'){y.n=y.n.trim()||'Nombre';h=S.ptCard(limpio(s,y),0)}
    if(s==='videos'){if(y.id){y=limpio(s,y);h='<div class="ytp-v">'+S.ytHtml(y)+'</div><p class="ytp-now">'+esc(y.t)+'</p>'}else h='<p class="ed-pv0">Pega el enlace del video para verlo aquí.</p>'}
    if(s==='reels'){if(!igId(y.url)&&!y.foto&&!y.vid)h='<p class="ed-pv0">Pega el enlace del reel para verlo aquí.</p>';else{if(!igId(y.url))y.url='https://www.instagram.com/reel/xxxxx/';y.t=y.t.trim()||'Título del reel';h=S.rCard(limpio(s,y),0)}}
    if(s==='prensa'){y.t=y.t.trim()||'Titular de la noticia';y.m=y.m.trim()||'Medio';if(!y.url)y.url='https://ejemplo.ec/';if(y.pag&&!y.foto)y.pag=false;y=limpio(s,y);h='<ul class="prensa '+(i<INI?'np':'np-g')+'">'+S.prCard(y,0,!i)+'</ul>';d=!i?'Está en primer lugar: es la portada grande del inicio.':i<INI?'Se ve en el inicio y en «Todas las noticias».':'Se ve en «Todas las noticias». Para que salga en el inicio, muévela entre las cinco primeras.'}
    if(c._h!==h){c._h=h;c.innerHTML=h}
    $('#edPl',ed).textContent=d;
    var z=(i?boton(T[s].f?'Poner la primera':'Poner el primero','data-ed-primero','ed-q'):'')+boton(T[s].q,'data-ed-quita','ed-q ed-rojo'),q=$('#edZ',ed);if(q._h!==z&&!$('.is-si',q)){q._h=z;q.innerHTML=z}}

  /* ---------- equipo: quién puede entrar ---------- */
  function clave(id,l,ay){return '<div class="ed-c"><label for="'+id+'">'+l+'</label><span class="ed-cl"><input id="'+id+'" name="clave" type="password" autocomplete="new-password" minlength="10" required'+(ay?' aria-describedby="'+id+'-a"':'')+'><button type="button" data-ed-ver>Mostrar</button></span>'+(ay?'<small id="'+id+'-a">'+ay+'</small>':'')+'</div>'}
  function vEquipo(){
    var G=ED.gente,m=ED.eq||{},v=m.v||{},h='<header class="ed-ti"><h1 tabindex="-1" id="edH">Equipo</h1><p>Solo estas personas pueden entrar a la intranet y cambiar la web.</p></header>';
    if(IN)h+='<p class="ed-av">Esta página es de muestra: puedes probarla, pero no crea accesos reales ni guarda contraseñas.</p>';
    if(m.t)h+='<p class="ed-av'+(m.mal?' ed-fa':'')+'" role="'+(m.mal?'alert':'status')+'">'+esc(m.t)+'</p>';
    if(!G)return h+'<p class="ed-va">Cargando…</p>';
    var yo=G.filter(function(p){return p.yo})[0]||{},ad=G.filter(function(p){return p.adm})[0];
    return h+'<ul class="ed-eq">'+G.map(function(p,i){var fijo=p.adm&&!p.yo;return '<li'+(p.adm?' class="is-adm"':'')+'><div><b>'+esc(p.n)+(p.yo?' (tú)':'')+'</b><span>'+esc(p.u)+'</span></div>'+(p.adm?'<em class="ed-adm">'+ico('i-check')+'Administradora</em>':'')+(fijo?'':'<details><summary>'+(p.yo?'Cambiar mi contraseña':'Cambiar acceso')+'</summary><form data-ed-eq="clave" data-u="'+esc(p.u)+'">'+clave('ed-cl'+i,'Nueva contraseña')+'<button class="ed-b1 is-ok">Guardar contraseña</button>'+(p.yo?'':boton('Quitar acceso','data-ed-fuera="'+esc(p.u)+'"','ed-q ed-rojo'))+'</form></details>')+'</li>'}).join('')+'</ul>'+
      (ad?'<p class="ed-nota ed-reg">'+(yo.adm?'Eres la administradora: puedes añadir o quitar a cualquier persona, y nadie puede quitarte a ti ni cambiar tu contraseña.':esc(ad.n)+' es la administradora: su cuenta no se puede quitar. Tú puedes hacer todo lo demás, también añadir o quitar personas.')+'</p>':'')+
      '<section class="ed-gr"><h2>Añadir a alguien del equipo</h2><form data-ed-eq="nueva" novalidate><p class="ed-nota">Podrá hacer lo mismo que la administradora, menos quitarla.</p><div class="ed-2"><div class="ed-c"><label for="ed-enom">Nombre</label><input id="ed-enom" name="nombre" autocomplete="off" maxlength="40" value="'+esc(v.nombre||'')+'"></div><div class="ed-c"><label for="ed-eusu">Usuario o correo</label><input id="ed-eusu" name="usuario" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" value="'+esc(v.usuario||'')+'"></div></div>'+clave('ed-ecl','Contraseña para empezar','Al menos 10 caracteres. Podrá cambiarla después.')+'<button class="ed-b1 is-ok">Añadir al equipo</button></form></section>'}
  async function gente(d,v){
    try{var r;if(P){var f=null;if(d){f=new FormData();for(var k in d)f.append(k,d[k])}r=await pide('equipo',d?{method:'POST',body:f}:{})}else r=IN.equipo(d);ED.gente=r.gente;ED.eq=d?{t:r.dicho}:null}
    catch(e){ED.eq={mal:1,t:e.t||'No se pudo abrir el equipo. Vuelve a intentarlo.',v:v};ED.gente=ED.gente||[];if(e.salio){ED.salio=true;ED.fase='error:'+e.t}}
    if(ED.v==='equipo'){pinta();if(d){var a=$('.ed-av[role]',ed);if(a)a.scrollIntoView({block:'center'})}}}

  function aviso(x){return x._a?'<p class="ed-av'+(x._a.charAt(0)==='!'?' ed-fa':'')+'" role="status">'+esc(x._a.replace(/^!/,''))+'</p>':''}
  /* con solo pegar el enlace, el servidor trae el título, la portada y, si Instagram lo permite, el video */
  async function trae(x,s,id){
    if(s==='prensa'){  /* el medio y la fecha salen del enlace; el titular lo lee el servidor */
      var fe=/\/(20\d\d)\/(\d\d)\/(\d\d)\//.exec(id),me=S.prMedio(id);if(me&&!x.m)x.m=me;if(fe&&!x.f)x.f=fe.slice(1).join('-');
      if(!P||!me||x.t)return;x._a='Buscando el titular…';if(item()===x)pinta();
      try{var n=await pide('info&red=web&u='+encodeURIComponent(id.replace(/^https?:\/\//i,'').replace(/[?#].*$/,'')));if(x.url!==id)return;if(n.t&&!x.t)x.t=n.t;if(n.f&&!x.f)x.f=n.f;x._a=n.t?'':'Escribe el titular tal como lo publicó el medio.'}catch(e){x._a='Escribe el titular tal como lo publicó el medio.'}
      cambio();if(item()===x)pinta();return}
    if(!P)return;var sigue=function(){return (s==='videos'?x.id:igId(x.url))===id},ver=function(t){x._a=t;if(item()===x)pinta()};
    ver(s==='videos'?'Buscando el título…':'Buscando el título y la portada…');
    try{
      var r=await pide('info&red='+(s==='videos'?'yt':'ig')+'&id='+id);if(!sigue())return;
      if(r.t&&!x.t)x.t=r.t;if(s==='reels'){x.solo=!!r.solo;if(r.foto&&!x.foto)x.foto=r.foto}cambio();
      if(s==='reels'&&r.video&&!x.vid&&!(RB[id]||{}).vid){ver('Trayendo el video. Puede tardar un minuto…');var v={},mal='';try{v=await pide('info&red=ig&parte=video&id='+id)}catch(e){mal='!'+(e.t||'No se pudo traer el video. Sube el archivo aquí abajo.')}if(!sigue())return;if(v.vid){x.vid=v.vid;cambio()}if(mal)return ver(mal)}
      ver(s==='reels'&&!r.foto&&!x.foto?'!Instagram no entregó la portada. Súbela aquí abajo.':'')
    }catch(e){if(sigue())ver(s==='videos'?'':'!No se pudo traer el reel. Escribe el título y sube la portada y el video.')}}

  /* ---------- barra de guardar: aparece solo cuando hay algo pendiente ---------- */
  function pie(){if(!ed)return;var f=$('#edF'),m=ED.fase,h='';clearTimeout(ED.tl);
    if(m==='guardando')h='<p role="status">Guardando…</p>';
    else if(m==='salir')h='<p role="status">Tienes cambios sin guardar.</p>'+boton('Salir sin guardar','data-ed-des="1"','ed-q')+boton('Guardar y salir','data-ed-guarda="1"','is-ok');
    else if(m.slice(0,6)==='error:')h='<p role="alert" class="ed-fa">'+esc(m.slice(6))+'</p>'+(ED.salio?boton('Volver a entrar','data-ed-entra','is-ok'):boton('Guardar cambios','data-ed-guarda','is-ok'));
    else if(ED.dirty)h='<p role="status">'+(m.slice(0,6)==='aviso:'?esc(m.slice(6)):'Cambios sin guardar')+'</p>'+boton('Descartar','data-ed-des','ed-q')+boton('Guardar cambios','data-ed-guarda','is-ok');
    else if(m==='listo'){h='<p role="status">Guardado. Ya se ve en la web.</p>'+boton('Ver la web','data-ed-web');ED.tl=setTimeout(function(){if(ED.fase==='listo'){ED.fase='';pie()}},9000)}
    if(f._h!==h){f._h=h;f.innerHTML=h;f.classList.toggle('is-on',!!h)}
    $$('[data-ed-pun]',ed).forEach(function(b){b.hidden=!ED.dirty});vuelta()}
  /* al ver la web desde la intranet: una pastilla para volver y, si falta, guardar */
  function vuelta(){if(!vt)return;var web=ed&&ed.hidden,h=!web||IN&&!ED.dirty?'':(ED.dirty?'<span>Así quedará. Falta guardar.</span>'+(ED.fase==='guardando'?'':boton('Guardar','data-ed-guarda')):'')+(P||ED.dirty?boton(ico('i-left')+'Volver a la intranet','data-ed-vuelta','is-ok'):'');vt.hidden=!h;H.classList.toggle('ed-ve',!!h);if(vt._h!==h){vt._h=h;vt.innerHTML=h}}

  function pinta(foco){
    var b=$('#edB'),y=b.scrollTop,a=document.activeElement,id=foco===undefined&&a&&ed.contains(a)&&a.id&&a.id!=='edH'?a.id:'',p=null;if(id)try{p=[a.selectionStart,a.selectionEnd]}catch(e){}
    if(ED.it&&!item())ED.it=null;
    b.innerHTML='<div class="ed-in">'+(ED.v==='inicio'?vInicio():ED.v==='equipo'?vEquipo():ED.v==='mensajes'?vMensajes():ED.it?vFicha():vLista())+'</div>';ed.classList.remove('is-filtra');previa();filtra();
    $$('.ed-nv [data-ed-ir]',ed).forEach(function(n){if(n.getAttribute('data-ed-ir')===ED.v)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});
    document.title=(ED.v==='inicio'?'':(ED.v==='equipo'?'Equipo':ED.v==='mensajes'?'Mensajes':T[ED.v].n)+' | ')+'Intranet de Sacha';
    b.scrollTop=foco===undefined?y:0;pie();
    if(id){var q=document.getElementById(id);if(q){q.focus({preventScroll:true});if(p&&p[0]!==null)try{q.setSelectionRange(p[0],p[1])}catch(e){}}}
    else if(foco){var e=$(foco,ed);if(e)e.focus({preventScroll:foco==='#edH'})}}
  function error(el,t){var c=el.closest('.ed-c,.ed-ph'),p=c&&$('.ed-e',c);if(!p)return;p.textContent=t;p.hidden=!t;var i=$('[data-ed-k]',c);if(i)i.setAttribute('aria-invalid',String(!!t))}

  /* ---------- pasar de una pantalla a otra; el botón Atrás del navegador también funciona ---------- */
  function hist(m,s,k){try{history[m]({ed:{s:s,k:k||0}},'')}catch(e){}}
  function ver(s,k,o){o=o||{};var b=$('#edB'),de=ED.it&&item(),deS=ED.v;if(!ED.it)ED.y[ED.v]=b.scrollTop;
    suelta();ED.v=s;if(T[s])ED.sec=s;ED.it=k&&T[s]?busca(s,k):null;var deM=ED.m;ED.m=s==='mensajes'&&k?k:null;ED.msE='';if(s==='inicio'){ED.cop=null;ED.copA=0}menu(false);if(ED.fase==='salir'||ED.fase==='listo'&&!o.queda)ED.fase='';
    if(o.h!==0)hist(o.h||'pushState',s,ED.it||ED.m?k:0);
    if(s==='equipo'){ED.eq=null;ED.gente=null}
    pinta(o.foco||'#edH');
    if(de&&!ED.it&&deS===s){b.scrollTop=ED.y[s]||0;var r=$('[data-ed-abre="'+de._k+'"]',ed);if(r){r.focus({preventScroll:true});r.scrollIntoView({block:'nearest'})}}
    if(deM&&!ED.m&&s==='mensajes'){var r2=$('[data-ed-msj="'+deM+'"]',ed);if(r2){r2.focus({preventScroll:true});r2.scrollIntoView({block:'nearest'})}}
    if(s==='equipo')gente();if(s==='inicio'||s==='mensajes'&&!(ED.m&&ED.ms))mensajes()}
  function vuelve(){var s=ED.v==='mensajes'?'mensajes':ED.sec;if(ED.dl){ED.dl=0;var k=ED.it||ED.m;history.back();setTimeout(function(){if((ED.it||ED.m)===k)ver(s,0,{h:'replaceState'})},400)}else ver(s,0,{h:'replaceState'})}
  addEventListener('popstate',function(e){var st=e.state&&e.state.ed;if(!ed||IN&&!IN.dentro())return;
    if(!st){if(!ed.hidden&&IN)IN.ir('web');return}
    if(st.s==='web'){if(!ed.hidden)cierra(0);return}
    if(ed.hidden)muestra();ED.dl=0;ver(st.s,st.k,{h:0})});
  function menu(si){ed.classList.toggle('is-menu',si);var b=$('[data-ed-menu]',ed);b.setAttribute('aria-expanded',String(si));$('span',b).textContent=si?'Cerrar':'Menú'}

  function crea(){
    if(ed)return;ed=document.createElement('div');ed.className='ed';ed.id='ed';ed.hidden=true;ed.setAttribute('data-lenis-prevent','');
    var l=$('.zh-logo svg'),logo=l?l.outerHTML:'<b>Proyecto Sacha</b>',nv=function(s,n,i){return '<button type="button" data-ed-ir="'+s+'">'+ico(i)+'<span>'+n+'</span>'+(s==='mensajes'?'<em data-ed-n hidden></em>':'')+'</button>'};
    ed.innerHTML='<header class="ed-top"><span class="ed-lo" role="img" aria-label="Proyecto Sacha">'+logo+'</span><button type="button" data-ed-menu aria-expanded="false" aria-controls="edNv"><i data-ed-pun hidden></i><span>Menú</span><em data-ed-n hidden></em></button></header><nav class="ed-nv" id="edNv" aria-label="Intranet"><span class="ed-lo" role="img" aria-label="Proyecto Sacha">'+logo+'</span><div class="ed-n1">'+nv('inicio','Inicio','i-home')+nv('mensajes','Mensajes','i-mail')+SECS.map(function(s){return nv(s,T[s].n,T[s].ic)}).join('')+nv('equipo','Equipo','i-people')+'</div><div class="ed-n2"><button type="button" data-ed-web>'+ico('i-eye')+'Ver la web</button><p><span>'+(P||IN?esc((P||IN).nombre):'')+(P&&P.adm||IN?'<small>Administradora</small>':'')+'</span><button type="button" data-ed-salir>Salir</button></p></div></nav><main class="ed-ma"><div class="ed-b" id="edB"></div><div class="ed-f" id="edF"></div></main>';
    document.body.appendChild(ed);cuenta(ED.n);
    vt=document.createElement('div');vt.className='ed-vt';vt.hidden=true;vt.setAttribute('role','region');vt.setAttribute('aria-label','Intranet');document.body.appendChild(vt);vt.addEventListener('click',clic);
    ed.addEventListener('click',clic);ed.addEventListener('input',entra);ed.addEventListener('change',entra);ed.addEventListener('pointerdown',baja);ed.addEventListener('keydown',tecla);ed.addEventListener('submit',envia);ed.addEventListener('toggle',function(e){if(e.target.hasAttribute('data-ed-cop')){ED.copA=e.target.open;if(ED.copA&&!ED.cop)copias()}},true);
    ed.addEventListener('focusout',function(e){if(e.target.getAttribute&&e.target.getAttribute('data-ed-k')==='enlace')valida(e.target)});
    ed.addEventListener('dragover',function(e){if(e.target.closest('[data-ed-drop]'))e.preventDefault()});
    ed.addEventListener('drop',function(e){var z=e.target.closest('[data-ed-drop]'),f=e.dataTransfer&&e.dataTransfer.files[0];if(!z)return;e.preventDefault();if(f)recibe(/^video/.test(f.type)?'vid':'foto',f,z)});
  }
  function valida(el){var s=ED.sec,v=el.value.trim(),ok=!v||(s==='prensa'?/^https?:\/\/\S+\.\S+$/i.test(v):s==='videos'?ytId(v):igId(v));error(el,ok?'':s==='prensa'?'Copia el enlace completo de la nota, desde https://.':s==='videos'?'Este enlace no es de un video de YouTube. Cópialo desde el botón Compartir del video.':'Este enlace no es de un reel de Instagram. Cópialo desde el botón Compartir del reel.')}

  /* mientras la intranet está abierta, la web queda detrás, quieta y fuera del alcance del teclado */
  function detras(si){[].forEach.call(document.body.children,function(x){if(x===ed||x===vt||x.id==='toast'||x.tagName==='SCRIPT'||x.tagName==='STYLE')return;if(si&&!x.inert){x.inert=true;x._ed=1}else if(!si&&x._ed){x.inert=false;x._ed=0}});
    if(si){$$('video').forEach(function(v){if(!ed.contains(v))v.pause()});if($('#ytpV iframe'))CT.pinta.videos()}
    if(window.__lenis)__lenis[si?'stop':'start']()}
  function muestra(){crea();ed.hidden=false;H.classList.add('ed-on');detras(true);vuelta()}
  function abre(){if(ed&&!ed.hidden)return;var nuevo=!ed;if(!ED.dirty)abreDatos();muestra();
    var st=nuevo&&P&&history.state&&history.state.ed;if(st&&st.s!=='web'){hist('replaceState',st.s);ver(st.s,0,{h:0});return}   /* al recargar, se vuelve a la misma sección */
    ver(nuevo||!T[ED.v]&&ED.v!=='equipo'&&ED.v!=='mensajes'?'inicio':ED.v,ED.it&&item()?item()._k:0,{h:nuevo&&P?'replaceState':'pushState'})}
  /* ver la web: se muestran también los cambios que aún no se guardan */
  function cierra(h){if(!ed||ed.hidden)return true;suelta();if(ED.dirty)SECS.forEach(function(k){CT.set(k,ED.d[k])});
    ed.hidden=true;menu(false);if(ED.fase==='listo')ED.fase='';H.classList.remove('ed-on');document.title=tituloWeb;detras(false);if(h!==0&&P)hist('pushState','web');pie();
    if(T[ED.v]){if(ED.v==='pacientes')S.setTab('pad');[60,450].forEach(function(t){setTimeout(function(){if(ed.hidden)S.go(IR[ED.v],true)},t)})}return true}
  function seguro(b,t,fn){if(b._si){b._si=0;fn();return}b._si=1;b.classList.add('is-si');var o=b.innerHTML;b.textContent=t;setTimeout(function(){if(b._si&&b.isConnected){b._si=0;b.classList.remove('is-si');b.innerHTML=o}},4000)}
  function descarta(){ED.dirty=false;clearTimeout(ED.t);borrador(null);CT.aplica(ED.sav);ED.d={};abreDatos()}
  function sale(){if(IN){var i=IN;ed.hidden=true;H.classList.remove('ed-on');document.title=tituloWeb;detras(false);ED.v='inicio';ED.it=null;i.salir();return}pide('salir',{method:'POST'}).catch(function(){}).then(function(){location.href=P.url})}

  async function guarda(salir){
    suelta();
    for(var a=0;a<SECS.length;a++){var s=SECS[a],gs=listas(ED.d,s);
      for(var g=0;g<gs.length;g++)for(var i=0;i<gs[g].length;i++){var x=gs[g][i],f=falta(s,x);if(!f)continue;
        if(ed.hidden)muestra();ver(s,x._k);ED.fase='error:'+f+'. Complétalo o quítalo de la lista.';pie();
        var c=$({'Falta el titular':'#ed-t','Falta el título':'#ed-t','Falta el medio':'#ed-m','Falta el enlace':'#ed-enlace','Falta la imagen':'[data-ed-file=foto]','Falta la foto':'[data-ed-file=foto]','Falta el nombre':s==='pacientes'?'#ed-n':'#ed-t'}[f],ed);if(c){c.setAttribute('aria-invalid','true');c.focus()}return}}
    ED.fase='guardando';pie();var hubo=[],era=cp(ED.sav);
    try{
      if(!CT.listo)throw {t:'Todavía no se cargó lo guardado. Espera unos segundos y vuelve a intentarlo.'};
      for(var j=0;j<SECS.length;j++){var k=SECS[j],n=CT.limpia[k](ED.d[k],CT.base[k]),igual=js(n)===js(CT.base[k]),antes=ED.sav[k]?js(CT.limpia[k](ED.sav[k],CT.base[k])):'';
        if(igual?!antes:js(n)===antes)continue;await escribe(k,igual?null:n);hubo.push(k);if(igual)delete ED.sav[k];else ED.sav[k]=n}
      var it=item(),key=it&&it._k;ED.dirty=false;clearTimeout(ED.t);borrador(null);CT.aplica(ED.sav);abreDatos();if(IN&&hubo.length)IN.copia(era,hubo);if(key)ED.it=busca(ED.sec,key);ED.fase='listo';
      if(salir)return sale();if(ed.hidden){ED.fase='';pie();S.toast('Guardado. Ya se ve en la web.')}else pinta()
    }catch(e){if(e.salio)ED.salio=true;ED.fase='error:'+(e.t||(e.code==='invalid_argument'||e.code==='not_granted'?'Tu cuenta no tiene permiso para guardar en este enlace.':e.code==='quota_exceeded'?'Ya no hay espacio para guardar más. Quita algún elemento.':'No se pudo guardar. Revisa tu conexión y vuelve a intentarlo.'));if(ed.hidden)muestra();pie()}}

  async function recibe(k,f,zona){
    var x=item(),s=ED.sec,l=$('.ed-up',zona);if(!x||zona.classList.contains('is-w8'))return;zona.classList.add('is-w8');error(zona,'');if(l)l.firstChild.nodeValue=k==='vid'?'Subiendo video…':'Subiendo foto…';
    try{
      if(k==='vid'){if(s!=='reels'||!/^video\/(mp4|webm)$/.test(f.type))throw new Error('Usa un video MP4.');if(f.size>30*1048576)throw new Error('El video pesa más de 30 MB. Usa uno más corto o más liviano.');
        var c=!x.foto&&!(RB[igId(x.url)]||{}).img?await cuadro(f):null;x.vid=await sube(f,function(n){if(l&&l.isConnected)l.firstChild.nodeValue='Subiendo video… '+n+' %'});if(c)x.foto=await sube(c)}
      else{if(f.type&&!/^image\//.test(f.type))throw new Error('Elige una foto JPG o PNG.');var b=await foto(f,x.pag?2400:0);x.foto=await sube(b);if(s==='animales')x.cred='';if(x.pos)x.pos='50% 50%';var chica=b.chica}
      cambio();if(item()===x){pinta();if(chica){var z=$('[data-ed-drop="foto"]',ed);if(z)error(z,'Esta foto es pequeña y puede verse borrosa. Si tienes una más grande, cámbiala.')}}
    }catch(e){zona.classList.remove('is-w8');if(l&&l.isConnected)l.firstChild.nodeValue='Elegir otro archivo';error(zona,e.t||e.message&&!e.code?e.t||e.message:'No se pudo subir el archivo. Vuelve a intentarlo.')}}

  function mueve(L,a,b){L.splice(b,0,L.splice(a,1)[0])}
  function grupoDe(el){return +el.closest('[data-ed-g]').getAttribute('data-ed-g')}
  function clic(e){
    var b=e.target.closest('button');if(!b)return;var at=function(n){return b.getAttribute('data-ed-'+n)},tiene=function(n){return b.hasAttribute('data-ed-'+n)},x=item(),L;
    if(b.id==='edFo'){if(e.detail===0)return;var r=b.getBoundingClientRect();punto(b,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);return}
    if(tiene('menu'))return menu(!ed.classList.contains('is-menu'));
    if(at('ir')){ED.dl=0;return ver(at('ir'),0)}
    if(tiene('web')){if(IN)return IN.ir('web');return cierra()}
    if(tiene('vuelta')){abre();return}
    if(at('msj')){ED.dl=ED.v==='mensajes'?1:0;return ver('mensajes',at('msj'))}
    if(at('mf')!==null){ED.mf=+at('mf');return pinta()}
    if(at('cp'))return S.copy(at('cp'),'Copiado');
    if(at('mq')){var mq=at('mq'),mi=ED.m;if(mq==='borra')return seguro(b,'Toca otra vez para borrarlo',function(){mensajes({que:mq,id:mi}).then(function(){if(!ED.msE&&ED.m===mi)vuelve()})});b.disabled=true;return void mensajes({que:mq,id:mi}).then(function(){if(ED.msE||ED.m!==mi)return;S.toast(mq==='listo'?'Marcado como atendido':'Está otra vez en «Por atender»');if(mq==='listo')vuelve()})}
    if(at('rec'))return seguro(b,'Toca otra vez para recuperar',function(){if(ED.dirty){ED.copE='Tienes cambios sin guardar. Guárdalos o descártalos primero.';$('#edCop').innerHTML=vCopias();return}b.disabled=true;copias(at('rec'))});
    if(at('abre')){ED.dl=1;return ver(ED.sec,+at('abre'))}
    if(tiene('vuelve'))return vuelve();
    if(at('mas')!==null){var s=at('en')||ED.sec,g=+at('mas');L=listas(ED.d,s)[g];if(L.length>=LIM[s])return ver(s,0);suelta();var n=Object.assign(cp(NUEVO[s]),{_k:++N,_n:1});L[s==='prensa'?'unshift':'push'](n);ED.dl=ED.v===s?1:0;return ver(s,n._k,{foco:{prensa:'#ed-enlace',videos:'#ed-enlace',reels:'#ed-enlace',animales:'#ed-t',pacientes:'#ed-n'}[s]})}
    if(tiene('primero')){mueve(lista(ED.it.g),ED.it.i,0);ED.it.i=0;cambio();pinta();return}
    if(tiene('quita'))return seguro(b,'Toca otra vez para quitarlo',function(){var n=x._n;lista(ED.it.g).splice(ED.it.i,1);ED.it=null;if(!n)cambio();vuelve2()});
    if(tiene('fo0')){x.foto='';if(ED.sec==='animales'){var o0=CT.base.animales.lista.filter(function(y){return y.f===x.f})[0];if(o0){x.pos=o0.pos;x.cred=o0.cred}}cambio();return pinta()}
    if(tiene('vi0')){x.vid='';cambio();return pinta()}
    if(tiene('entra')){borrador(ED.d);ED.dirty=false;location.reload();return}
    if(tiene('salir')){suelta();if(ED.dirty){ED.fase='salir';menu(false);pie();var q=$('[data-ed-guarda]',ed);if(q)q.focus();return}return sale()}
    if(tiene('zip'))return zip(b);
    if(tiene('ver')){var i=b.previousElementSibling,o=i.type==='password';i.type=o?'text':'password';b.textContent=o?'Ocultar':'Mostrar';return}
    if(at('fuera'))return seguro(b,'Toca otra vez para quitarlo',function(){gente({que:'quita',usuario:at('fuera')})});
    if(at('des')!==null){if(at('des')){descarta();return sale()}return seguro(b,'¿Descartar todo?',function(){var k=x&&x._k;descarta();ED.fase='';ED.it=k?busca(ED.sec,k):null;pinta('#edH')})}
    if(at('guarda')!==null)return guarda(at('guarda')==='1')}
  function vuelve2(){if(ED.dl){ED.dl=0;history.back();setTimeout(function(){if($('#edPv',ed))ver(ED.sec,0,{h:'replaceState'})},400)}else ver(ED.sec,0,{h:'replaceState'})}
  function envia(e){e.preventDefault();var f=e.target,q=f.getAttribute('data-ed-eq');if(!q)return;var d={que:q,clave:f.clave.value,usuario:q==='clave'?f.getAttribute('data-u'):f.usuario.value.trim().toLowerCase()};if(q==='nueva')d.nombre=f.nombre.value.trim();gente(d,q==='nueva'?{nombre:d.nombre,usuario:d.usuario}:null)}
  function entra(e){
    var t=e.target,k=t.getAttribute('data-ed-k'),f=t.getAttribute('data-ed-file'),x=item();
    if(f){if(e.type==='change'&&t.files[0]){recibe(f,t.files[0],t.closest('.ed-ph'));t.value=''}return}
    if(t.hasAttribute('data-ed-busca'))return filtra();
    if(e.type==='change'&&t.tagName!=='SELECT'||!k||!x)return;
    if(k==='grupo'){var n=+t.value;if(n===ED.it.g)return;lista(ED.it.g).splice(ED.it.i,1);ED.d.videos.grupos[n].l.push(x);ED.it={g:n,i:ED.d.videos.grupos[n].l.length-1};return cambio()}
    if(k==='pag'){x.pag=t.value==='1';cambio();return pinta()}
    if(k==='do'||k==='dont')x[k]=t.value.split('\n');
    else if(k==='enlace'){x._r=t.value;var antes=ED.sec==='prensa'?x.url:ED.sec==='videos'?x.id:igId(x.url),ya;if(ED.sec==='prensa')ya=x.url=/^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(t.value.trim())?t.value.trim():'';else if(ED.sec==='videos')ya=x.id=ytId(t.value);else{x.url=igId(t.value)?t.value.trim():'';ya=igId(x.url)}if(ya||!t.value)error(t,'');cambio();if(ya!==antes&&ya){trae(x,ED.sec,ya);pinta()}return}
    else x[k]=t.value;
    cambio()}
  function punto(b,a,c){var x=item(),l=function(v){return Math.round(Math.max(0,Math.min(100,v)))};x.pos=l(a)+'% '+l(c)+'%';var i=$('i',b);i.style.left=l(a)+'%';i.style.top=l(c)+'%';cambio()}
  function tecla(e){
    var g=e.target.closest('.ed-g'),d={ArrowUp:-1,ArrowDown:1}[e.key];
    if(g&&d){e.preventDefault();var li=g.closest('li'),ol=li.parentNode,i=$$('li',ol).indexOf(li),j=i+d,gr=grupoDe(li),L=lista(gr);if(j<0||j>=L.length)return;mueve(L,i,j);cambio();pinta();var o=$$('.ed-g',$('[data-ed-g="'+gr+'"]',ed))[j];o.focus({preventScroll:true});o.scrollIntoView({block:'nearest'});return}
    if(e.target.id==='edFo'&&/^Arrow/.test(e.key)){e.preventDefault();var p=item().pos.split(' ').map(parseFloat);punto(e.target,p[0]+({ArrowLeft:-4,ArrowRight:4}[e.key]||0),p[1]+({ArrowUp:-4,ArrowDown:4}[e.key]||0));return}
    if(e.key==='Escape'){if(ed.classList.contains('is-menu')){menu(false);$('[data-ed-menu]',ed).focus()}else if((ED.it||ED.m)&&!/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))vuelve()}}
  /* arrastrar desde los puntos: la fila sigue al dedo y las demás le hacen espacio */
  function baja(e){
    var h=e.target.closest('.ed-g');if(!h||e.button>0)return;e.preventDefault();var li=h.closest('li'),ol=li.parentNode,caja=$('#edB'),de=$$('li',ol).indexOf(li),gr=grupoDe(li),asa=e.clientY-li.getBoundingClientRect().top,Y=e.clientY,raf=0;
    li.classList.add('is-mv');try{h.setPointerCapture(e.pointerId)}catch(er){}
    function pon(){li.style.transform='';var top=li.getBoundingClientRect().top,q=Y-asa,n,r;
      while((n=li.nextElementSibling)&&(r=n.getBoundingClientRect(),q+li.offsetHeight>r.top+r.height/2)){ol.insertBefore(n,li);top=li.getBoundingClientRect().top}
      while((n=li.previousElementSibling)&&(r=n.getBoundingClientRect(),q<r.top+r.height/2)){ol.insertBefore(li,n);top=li.getBoundingClientRect().top}
      li.style.transform='translateY('+(q-top)+'px)'}
    function anda(){var r=caja.getBoundingClientRect(),s=Y>r.bottom-56?11:Y<r.top+56?-11:0;if(s){caja.scrollTop+=s;pon()}raf=requestAnimationFrame(anda)}
    function mv(ev){Y=ev.clientY;pon()}
    function up(){cancelAnimationFrame(raf);h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);li.classList.remove('is-mv');li.style.transform='';var a=$$('li',ol).indexOf(li);if(a!==de){mueve(lista(gr),de,a);cambio();pinta()}}
    raf=requestAnimationFrame(anda);h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)}

  /* ---------- descargar los cambios: contenido.json + fotos y videos, en un .zip ---------- */
  function crc(u){var t=crc.t||(crc.t=Array.from({length:256},function(_,n){for(var k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0})),c=-1;for(var i=0;i<u.length;i++)c=t[(c^u[i])&255]^(c>>>8);return (c^-1)>>>0}
  function hazZip(fs){var enc=new TextEncoder(),out=[],cen=[],pos=0;fs.forEach(function(f){var n=enc.encode(f.n),z=crc(f.b),h=new DataView(new ArrayBuffer(30)),c=new DataView(new ArrayBuffer(46));
      [[0,0x04034b50,4],[4,20,2],[6,0x800,2],[12,0x5A21,2],[14,z,4],[18,f.b.length,4],[22,f.b.length,4],[26,n.length,2]].forEach(function(x){x[2]===4?h.setUint32(x[0],x[1],true):h.setUint16(x[0],x[1],true)});
      [[0,0x02014b50,4],[4,20,2],[6,20,2],[8,0x800,2],[14,0x5A21,2],[16,z,4],[20,f.b.length,4],[24,f.b.length,4],[28,n.length,2],[42,pos,4]].forEach(function(x){x[2]===4?c.setUint32(x[0],x[1],true):c.setUint16(x[0],x[1],true)});
      out.push(h,n,f.b);cen.push(c,n);pos+=30+n.length+f.b.length});
    var tam=cen.reduce(function(a,x){return a+x.byteLength},0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,fs.length,true);e.setUint16(10,fs.length,true);e.setUint32(12,tam,true);e.setUint32(16,pos,true);return new Blob(out.concat(cen,[e]),{type:'application/zip'})}
  async function zip(b){
    var o=b.textContent;b.textContent='Preparando…';b.disabled=true;
    try{
      var c={v:1},fs=[],visto={};SECS.forEach(function(k){if(ED.sav[k])c[k]=cp(ED.sav[k])});
      async function pasa(x){for(var k in x){var v=x[k];if(v&&typeof v==='object')await pasa(v);else if((k==='foto'||k==='vid')&&/^a:/.test(v)){if(!visto[v]){var bl=await (await fetch(med(v))).blob();var ex={'image/webp':'webp','image/jpeg':'jpg','image/png':'png','video/mp4':'mp4','video/webm':'webm'}[bl.type]||'webp';visto[v]='assets/editor/'+v.slice(2)+'.'+ex;fs.push({n:visto[v],b:new Uint8Array(await bl.arrayBuffer())})}x[k]=visto[v]}}}
      await pasa(c);fs.unshift({n:'contenido.json',b:new TextEncoder().encode(JSON.stringify(c,null,1))});var z=hazZip(fs),nm='contenido-sacha.zip';
      var d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:nm,data:z});
      b.textContent='Descargado'
    }catch(e){b.textContent=e&&e.code==='declined'?o:'No se pudo descargar'}
    b.disabled=false;setTimeout(function(){if(b.isConnected)b.textContent=o},3000)}

  function recupera(){var d=borrador();if(!d)return;try{SECS.forEach(function(k){CT.limpia[k](d[k],CT.base[k]);listas(d,k).forEach(function(L){L.forEach(function(x){x._k=++N})})})}catch(e){borrador(null);return}
    ED.d=d;ED.dirty=true;return true}
  addEventListener('beforeunload',function(e){if(ED.dirty){borrador(ED.d);e.preventDefault()}});
  CT.edita=function(c){  /* otra persona del equipo guardó algo mientras la intranet está abierta (Claude) */
    if(ED.fase==='guardando')return;var nuevo=js(c)!==js(ED.sav);ED.sav=c;if(ED.dirty)return;CT.aplica(c);if(nuevo&&ed&&!ed.hidden&&!(item()||{})._n){var x=item(),k=x&&x._k;abreDatos();ED.it=k?busca(ED.sec,k):null;pinta()}};
  /* mantiene la sesión abierta mientras se edita y avisa si llegó un mensaje */
  function hola(){if(document.hidden&&hola.t>Date.now()-240000)return;hola.t=Date.now();pide('hola').then(function(r){var mas=r.n>ED.n;if(r.n===ED.n)return;cuenta(r.n);if(ed&&!ed.hidden){if(mas)S.toast('Llegó un mensaje nuevo');if(ED.v==='mensajes'&&!ED.m||ED.v==='inicio')mensajes()}}).catch(function(){})}
  if(P)setInterval(hola,60000);else IN.avisa=function(){mensajes()};

  S.editor={abre:abre,cierra:cierra};
  S.editor.listo=Promise.race([CT.ya,new Promise(function(ok){setTimeout(ok,8000)})]).then(function(){ED.sav=cp(CT.g);var r=recupera();abre();var av='';try{av=sessionStorage.getItem('sacha-aviso')||'';sessionStorage.removeItem('sacha-aviso')}catch(e){}if(av)S.toast(av);if(r){ED.fase='aviso:Recuperamos los cambios que no habías guardado.';pie()}});
})();

/* ======================  EDITOR DEL PANEL DE SACHA  ======================
   La página pública no lo incluye: lo agregan panel.php (web publicada, con usuario y contraseña) o la intranet
   de Claude (panel/intranet.js), solo si la cuenta puede editar la página. Trabaja sobre la página real: se toca
   una foto o un video, se cambia en la ficha y el resultado se ve al momento. */
(function(){
  var S=window.__sacha,P=window.SACHA_PANEL||null,IN=!P&&S&&S.intranet;if(!S||S.panel)return;S.panel=1;
  var CT=S.CT,SECS=S.SECS,ANIS=S.ANIS,RB=S.RB,YB=S.YB,$=S.$,$$=S.$$,esc=S.esc,ico=S.ico,med=S.med,ytId=S.ytId,igId=S.igId,ytUrl=S.ytUrl,ytImg=S.ytImg,spImg=S.spImg,spPic=S.spPic,paPic=S.paPic,setTab=S.setTab,go=S.go,toast=S.toast;
  var ED={d:{},sav:{},sec:'animales',it:null,dirty:false,fase:''};
  var NOM={animales:'Animales',pacientes:'Pacientes',videos:'Videos',reels:'Reels',prensa:'Noticias'},IR={animales:'galeria',pacientes:'ayuda',videos:'podcast',reels:'reels',prensa:'prensa'},ed=null;
  function cp(x){return JSON.parse(JSON.stringify(x))}
  function js(x){return JSON.stringify(x)}
  function borrador(v){try{if(v===undefined)return JSON.parse(sessionStorage.getItem('sacha-borrador'));if(v===null)sessionStorage.removeItem('sacha-borrador');else sessionStorage.setItem('sacha-borrador',js(v))}catch(e){return null}}

  /* ---------- dónde se guarda: en la web publicada, panel.php; en Claude, la base de datos de la página ---------- */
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
    var c=document.createElement('canvas'),e,x;if(W){e=Math.max(W/w,H/h)}else{e=Math.min(1,(max||1400)/Math.max(w,h));W=Math.round(w*e);H=Math.round(h*e)}
    c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';x.drawImage(img,(W-w*e)/2,(H-h*e)/2,w*e,h*e);
    var b=await aBlob(c,'image/webp');return b&&b.type==='image/webp'?b:await aBlob(c,'image/jpeg')}
  async function foto(f,max){var b;try{b=await createImageBitmap(f)}catch(e){throw new Error('No se pudo abrir esta foto. Guárdala como JPG o PNG y vuelve a intentarlo.')}return lienzo(b,b.width,b.height,0,0,max)}
  function cuadro(f){return new Promise(function(ok,no){var v=document.createElement('video'),u=URL.createObjectURL(f);v.muted=true;v.playsInline=true;v.preload='auto';v.onloadeddata=function(){v.currentTime=Math.min(.6,(v.duration||1)/3)};v.onseeked=function(){lienzo(v,v.videoWidth,v.videoHeight,540,960).then(ok,no)};v.onerror=function(){no(new Error('No se pudo abrir este video. Usa un archivo MP4.'))};v.src=u})}

  /* ---------- acceso a las listas ---------- */
  function lista(g){return ED.sec==='videos'?ED.d.videos.grupos[g].l:ED.d[ED.sec].lista}
  function item(){return ED.it&&lista(ED.it.g)[ED.it.i]}
  function nombre(s,x){return (s==='pacientes'?x.n:x.t)||(s==='pacientes'?'Paciente sin nombre':s==='animales'?'Animal sin nombre':s==='videos'?'Video sin título':s==='reels'?'Reel sin título':'Noticia sin titular')}
  function falta(s,x){if(s==='prensa')return !(x.t||'').trim()?'Falta el titular':!(x.m||'').trim()?'Falta el medio':x.pag&&!x.foto?'Falta la imagen':!x.pag&&!x.url?'Falta el enlace':'';if(s==='animales'&&!(x.t||'').trim()||s==='pacientes'&&!(x.n||'').trim())return 'Falta el nombre';if(s==='videos'&&!x.id||s==='reels'&&!igId(x.url))return 'Falta el enlace';if((s==='videos'||s==='reels')&&!(x.t||'').trim())return 'Falta el título';return ''}
  function mini(s,x){if(s==='animales')return spPic(x,'s','');if(s==='pacientes')return paPic(x,'');if(s==='videos')return x.id?ytImg(x):'';if(s==='prensa')return x.foto?'<img src="'+esc(med(x.foto))+'" alt="">':'<i class="ed-pz">'+esc((x.m||'?').trim().replace(/^(El|La) /,'').charAt(0))+'</i>';var id=igId(x.url),u=med(x.foto)||(RB[id]||{}).img;return u?'<img src="'+esc(u)+'" alt="">':''}

  /* ---------- cambios: se ven al momento en la página, se guardan con el botón ---------- */
  function cambio(){if(IN)IN.quiere='';ED.dirty=true;ED.fase='';pie();clearTimeout(ED.t);ED.t=setTimeout(function(){CT.set(ED.sec,ED.d[ED.sec]);borrador(ED.d)},200)}
  function abreDatos(){SECS.forEach(function(k){ED.d[k]=cp(CT.now[k])})}

  function boton(t,at,cls){return '<button type="button" class="ed-b1 '+(cls||'')+'" '+at+'>'+t+'</button>'}
  function campo(k,l,v,o){o=o||{};var id='ed-'+k,ay=o.ay?'<small id="'+id+'-a">'+o.ay+'</small>':'',at=' id="'+id+'" data-ed-k="'+k+'"'+(o.max?' maxlength="'+o.max+'"':'')+(o.ay?' aria-describedby="'+id+'-a"':'');
    return '<div class="ed-c"><label for="'+id+'">'+l+'</label>'+(o.area?'<textarea rows="'+o.area+'"'+at+'>'+esc(v||'')+'</textarea>':o.op?'<select'+at+'>'+o.op.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>':'<input type="'+(o.tipo||'text')+'" autocomplete="off"'+at+(o.ph?' placeholder="'+o.ph+'"':'')+' value="'+esc(v||'')+'">')+ay+'<p class="ed-e" hidden></p></div>'}
  function archivo(k,t,ac){return '<label class="ed-b1 ed-up">'+t+'<input type="file" accept="'+ac+'" data-ed-file="'+k+'"></label>'}

  function filas(L,g){var s=ED.sec;return '<ol class="ed-l" data-ed-g="'+(g===undefined?'':g)+'">'+L.map(function(x,i){var m=mini(s,x),f=falta(s,x),sub=s==='animales'?x.sci:s==='pacientes'?x.sp:s==='prensa'?[x.m,S.prFecha(x.f||'')].filter(Boolean).join(', '):'';return '<li class="ed-r is-'+s+'"><button type="button" class="ed-g" aria-label="Mover '+esc(nombre(s,x))+'. Usa las flechas arriba y abajo"><i></i></button><button type="button" class="ed-o" data-ed-abre="'+i+'"><span class="ed-m">'+m+'</span><span class="ed-n"><b>'+esc(nombre(s,x))+'</b>'+(f?'<small class="ed-fa">'+f+'</small>':sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+ico('i-right')+'</button></li>'}).join('')+'</ol>'}
  function vLista(){
    var s=ED.sec,c=ED.d[s],h='';
    h+='<p class="ed-i">'+(innerWidth>=900?'Toca en la web '+{animales:'el animal',pacientes:'el paciente',videos:'el video',reels:'el reel',prensa:'la noticia'}[s]+' que quieras cambiar, o búscala en esta lista.':'Toca '+{animales:'un animal',pacientes:'un paciente',videos:'un video',reels:'un reel',prensa:'una noticia'}[s]+' para cambiar sus datos.')+' Arrastra desde los puntos para cambiar el orden.'+(s==='prensa'?' La primera se ve más grande.':'')+'</p>';
    if(s==='videos'){h+=c.grupos.map(function(g,i){return '<div class="ed-gr"><div class="ed-grh"><div class="ed-c"><label for="ed-g'+i+'">'+(c.grupos.length>1?'Nombre de la lista '+(i+1):'Nombre de la lista')+'</label><input id="ed-g'+i+'" data-ed-gn="'+i+'" maxlength="30" autocomplete="off" value="'+esc(g.n.trim())+'"></div>'+(c.grupos.length>1?boton('Quitar lista','data-ed-gx="'+i+'"','ed-q'):'')+'</div>'+filas(g.l,i)+boton(ico('i-plus')+'Añadir video','data-ed-mas="'+i+'"','ed-mas')+'</div>'}).join('');if(c.grupos.length<4)h+=boton(ico('i-plus')+'Añadir otra lista','data-ed-gm','ed-mas')}
    else if(s==='prensa')h+=boton(ico('i-plus')+'Añadir noticia','data-ed-mas=""','ed-mas')+filas(c.lista);
    else h+=filas(c.lista)+boton(ico('i-plus')+{animales:'Añadir animal',pacientes:'Añadir paciente',reels:'Añadir reel'}[s],'data-ed-mas=""','ed-mas');
    if(s!=='pacientes')h+='<details class="ed-d"'+(ED.cab?' open':'')+'><summary>Título y texto de la sección</summary>'+campo('titulo','Título',c.titulo,{max:90})+campo('texto','Texto',c.texto,{area:3,max:400})+'</details>';
    if(!P)h+='<details class="ed-d"><summary>Llevar los cambios a la web de la fundación</summary><p>Lo que guardas aquí se ve en este enlace. Para pasarlo a la web de la fundación, descarga este archivo y descomprímelo dentro de la carpeta del sitio.</p>'+boton('Descargar los cambios','data-ed-zip')+'</details>';
    if(js(CT.limpia[s](c,CT.base[s]))!==js(CT.base[s]))h+='<div class="ed-z">'+boton('Volver al contenido original','data-ed-orig','ed-q')+'</div>';
    return h}

  function vFicha(){
    var s=ED.sec,x=item(),h='<button type="button" class="ed-v" data-ed-vuelve>'+ico('i-left')+'Volver a la lista</button>',u,orig;
    if(s==='animales'||s==='pacientes'){
      u=s==='animales'?spImg(x,''):med(x.foto);orig=s==='animales'&&x.foto&&x.f;
      h+='<div class="ed-ph" data-ed-drop="foto">'+(u?'<div class="ed-fr"><button type="button" class="ed-fo" id="edFo" aria-label="Elegir qué parte de la foto se ve siempre. Usa las flechas"><img src="'+esc(u)+'" alt="" draggable="false"><i style="left:'+x.pos.split(' ')[0]+';top:'+x.pos.split(' ')[1]+'"></i></button></div><p>Toca la parte de la foto que siempre debe verse.</p>':'<p class="ed-nof">Todavía no tiene foto.</p>')+'<div class="ed-a">'+archivo('foto',u?'Cambiar foto':'Subir foto','image/*')+(orig?boton('Volver a la foto original','data-ed-fo0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'}
    if(s==='animales')h+=campo('t','Nombre',x.t,{max:40})+campo('sci','Nombre científico',x.sci,{max:60})+campo('k','Frase destacada',x.k,{area:2,max:160})+campo('d','Descripción',x.d,{area:3,max:420})+campo('do','Haz esto',(x.do||[]).join('\n'),{area:4,ay:'Escribe un consejo en cada línea.'})+campo('dont','No hagas esto',(x.dont||[]).join('\n'),{area:4,ay:'Escribe un consejo en cada línea.'})+campo('ani','Tipo de animal',x.ani,{op:ANIS.map(function(a){return [a.id,a.title]}),ay:'Se usa en el botón «Reportar este animal».'})+campo('cred','Crédito de la foto',x.cred,{max:120,ay:'Por ejemplo, «Foto: Proyecto Sacha». Puede quedar vacío.'});
    if(s==='pacientes')h+=campo('n','Nombre',x.n,{max:40})+campo('sp','Especie',x.sp,{max:40})+campo('story','Historia',x.story,{area:4,max:260});
    if(s==='videos'){h+=campo('enlace','Enlace del video en YouTube',x._r!==undefined?x._r:x.id?ytUrl(x):'',{tipo:'url',ph:'https://www.youtube.com/watch?v=…'})+aviso(x)+campo('t','Título',x.t,{max:120});if(ED.d.videos.grupos.length>1)h+=campo('grupo','Lista',ED.it.g,{op:ED.d.videos.grupos.map(function(g,i){return [i,g.n.trim()||'Lista '+(i+1)]})});
      h+='<div class="ed-ph" data-ed-drop="foto"><p class="ed-lb">Portada</p>'+(x.id?'<div class="ed-fr is-w">'+ytImg(x)+'</div>':'')+(!P&&!x.foto&&!YB[x.id]?'<p>En este enlace de Claude no se puede traer la portada de YouTube: súbela aquí. En la web de la fundación aparece sola.</p>':'')+'<div class="ed-a">'+archivo('foto',x.foto?'Cambiar portada':'Subir otra portada','image/*')+(x.foto?boton('Usar la de YouTube','data-ed-fo0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'}
    if(s==='reels'){var id=igId(x.url),b=RB[id]||{},im=med(x.foto)||b.img,v=med(x.vid)||b.vid;
      h+=campo('enlace','Enlace del reel en Instagram',x._r!==undefined?x._r:x.url,{tipo:'url',ph:'https://www.instagram.com/reel/…'})+aviso(x)+campo('t','Título',x.t,{max:90})+
      '<div class="ed-ph" data-ed-drop="vid"><p class="ed-lb">Video que se mueve en el carrusel</p>'+(v?'<div class="ed-fr is-v"><video src="'+esc(v)+'" muted loop autoplay playsinline></video></div>':'<p>'+(x.solo?'Este reel usa música comercial e Instagram no deja verlo fuera de su app. Sube el archivo original (MP4 vertical, hasta 30 MB) para que se vea en la web.':'Sube el archivo original (MP4 vertical, hasta 30 MB) para que se mueva. Sin él se muestra solo la portada.')+'</p>')+'<div class="ed-a">'+archivo('vid',v?'Cambiar video':'Subir video','video/mp4,video/webm')+(x.vid?boton('Quitar el video','data-ed-vi0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'+
      '<div class="ed-ph" data-ed-drop="foto"><p class="ed-lb">Portada</p>'+(im?'<div class="ed-fr is-v"><img src="'+esc(im)+'" alt=""></div>':'')+'<div class="ed-a">'+archivo('foto',im?'Cambiar portada':'Subir portada','image/*')+(x.foto&&b.img?boton('Volver a la portada original','data-ed-fo0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'}
    if(s==='prensa'){im=med(x.foto);
      h+=campo('pag','¿Qué vas a mostrar?',x.pag?'1':'',{op:[['','Una nota publicada en internet'],['1','Una portada o un boletín escaneado']]})+
      campo('enlace',x.pag?'Enlace de la nota (opcional)':'Enlace de la nota',x._r!==undefined?x._r:x.url,{tipo:'url',ph:'https://www.expreso.ec/…'})+aviso(x)+campo('m','Medio',x.m,{max:40,ay:'Por ejemplo, «El Universo».'})+campo('t','Titular',x.t,{area:3,max:200,ay:'Cópialo tal como lo publicó el medio.'})+campo('f','Fecha de publicación',x.f,{tipo:'date'})+(x.pag?'':campo('d','Entrada (opcional)',x.d,{area:3,max:300,ay:'Se ve cuando la noticia está en primer lugar.'}))+
      '<div class="ed-ph" data-ed-drop="foto"><p class="ed-lb">'+(x.pag?'Imagen de la portada':'Foto (opcional)')+'</p>'+(im?'<div class="ed-fr'+(x.pag?' is-pg':' is-w')+'"><img src="'+esc(im)+'" alt=""></div>':'')+'<p>'+(x.pag?'Una foto o un escaneo de la página completa, en JPG o PNG. Si la tienes en PDF, guárdala antes como imagen.':'Usa solo fotos de Sacha o que el medio les haya autorizado.')+'</p><div class="ed-a">'+archivo('foto',im?'Cambiar imagen':'Subir imagen','image/*')+(x.foto?boton('Quitar la imagen','data-ed-fo0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'}
    return h+'<div class="ed-z">'+boton({animales:'Quitar este animal',pacientes:'Quitar este paciente',videos:'Quitar este video',reels:'Quitar este reel',prensa:'Quitar esta noticia'}[s],'data-ed-quita','ed-q ed-rojo')+'</div>'}

  function aviso(x){return x._a?'<p class="ed-av'+(x._a.charAt(0)==='!'?' ed-fa':'')+'" role="status">'+esc(x._a.replace(/^!/,''))+'</p>':''}
  /* con solo pegar el enlace, el servidor trae el título, la portada y, si Instagram lo permite, el video */
  async function trae(x,s,id){
    if(s==='prensa'){  /* el medio y la fecha salen del enlace; el titular lo lee el servidor */
      var fe=/\/(20\d\d)\/(\d\d)\/(\d\d)\//.exec(id),me=S.prMedio(id);if(me&&!x.m)x.m=me;if(fe&&!x.f)x.f=fe.slice(1).join('-');
      if(!P||!me||x.t)return;x._a='Buscando el titular…';if(item()===x)pinta('igual');
      try{var n=await pide('info&red=web&u='+encodeURIComponent(id.replace(/^https?:\/\//i,'').replace(/[?#].*$/,'')));if(x.url!==id)return;if(n.t&&!x.t)x.t=n.t;if(n.f&&!x.f)x.f=n.f;x._a=n.t?'':'Escribe el titular tal como lo publicó el medio.'}catch(e){x._a='Escribe el titular tal como lo publicó el medio.'}
      cambio();if(item()===x)pinta('igual');return}
    if(!P)return;var sigue=function(){return (s==='videos'?x.id:igId(x.url))===id},ver=function(t){x._a=t;if(item()===x)pinta('igual')};
    ver(s==='videos'?'Buscando el título…':'Buscando el título y la portada…');
    try{
      var r=await pide('info&red='+(s==='videos'?'yt':'ig')+'&id='+id);if(!sigue())return;
      if(r.t&&!x.t)x.t=r.t;if(s==='reels'){x.solo=!!r.solo;if(r.foto&&!x.foto)x.foto=r.foto}cambio();
      if(s==='reels'&&r.video&&!x.vid&&!(RB[id]||{}).vid){ver('Trayendo el video. Puede tardar un minuto…');var v={},mal='';try{v=await pide('info&red=ig&parte=video&id='+id)}catch(e){mal='!'+(e.t||'No se pudo traer el video. Sube el archivo aquí abajo.')}if(!sigue())return;if(v.vid){x.vid=v.vid;cambio()}if(mal)return ver(mal)}
      ver(s==='reels'&&!r.foto&&!x.foto?'!Instagram no entregó la portada. Súbela aquí abajo.':'')
    }catch(e){if(sigue())ver(s==='videos'?'':'!No se pudo traer el reel. Escribe el título y sube la portada y el video.')}}
  function pie(){if(!ed)return;var f=$('#edF'),m=ED.fase,h;
    if(m==='guardando')h='<p role="status">Guardando…</p>';
    else if(m==='cerrar')h='<p role="status">¿Guardar los cambios antes de cerrar?</p>'+boton('Cerrar sin guardar','data-ed-des="1"')+boton('Guardar','data-ed-guarda="1"','is-ok');
    else if(m.slice(0,6)==='error:')h='<p role="alert" class="ed-fa">'+esc(m.slice(6))+'</p>'+(ED.salio?boton('Volver a entrar','data-ed-entra','is-ok'):boton('Guardar','data-ed-guarda','is-ok'));
    else if(ED.dirty)h='<p role="status">Cambios sin guardar</p>'+boton('Descartar','data-ed-des')+boton('Guardar','data-ed-guarda','is-ok');
    else h='<p role="status">'+(m==='listo'?'Cambios guardados':'Los cambios se ven al momento en la página.')+'</p>';
    f.innerHTML=h}
  function pinta(foco){
    $$('[data-ed-tab]',ed).forEach(function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-ed-tab')===ED.sec))});
    var b=$('#edB'),y=b.scrollTop,fi=!!item();if(!fi)ED.it=null;b.innerHTML=fi?vFicha():vLista();b.scrollTop=foco==='igual'?y:0;pie();
    if(foco&&foco!=='igual'){var e=$(foco,ed);if(e)e.focus()}}
  function error(el,t){var c=el.closest('.ed-c,.ed-ph'),p=c&&$('.ed-e',c);if(!p)return;p.textContent=t;p.hidden=!t;var i=$('[data-ed-k]',c);if(i)i.setAttribute('aria-invalid',String(!!t))}

  function crea(){
    if(ed)return;ed=document.createElement('aside');ed.className='ed';ed.id='ed';ed.hidden=true;ed.setAttribute('role','dialog');ed.setAttribute('aria-label','Panel de Sacha');ed.setAttribute('data-lenis-prevent','');
    ed.innerHTML='<div class="ed-h"><div><h2 tabindex="-1" id="edH">Panel de Sacha</h2>'+(P?'<p>'+esc(P.nombre)+' · <a href="'+P.url+'?a=equipo">Equipo</a> · <button type="button" data-ed-salir>Salir</button></p>':IN?'<p>'+esc(IN.nombre)+' · <button type="button" data-ed-equipo>Equipo</button> · <button type="button" data-ed-salir>Salir</button></p>':'')+'</div><button type="button" class="ed-x" data-ed-cierra aria-label="Cerrar el editor y ver la web completa">'+ico('i-close')+'</button></div><div class="ed-t" role="tablist" aria-label="Qué quieres editar">'+SECS.map(function(k){return '<button type="button" role="tab" data-ed-tab="'+k+'">'+NOM[k]+'</button>'}).join('')+'</div><div class="ed-b" id="edB"></div><div class="ed-f" id="edF"></div>';
    document.body.appendChild(ed);
    ed.addEventListener('click',clic);ed.addEventListener('input',entra);ed.addEventListener('change',entra);ed.addEventListener('pointerdown',baja);ed.addEventListener('keydown',tecla);
    ed.addEventListener('focusout',function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-ed-k');if(k==='enlace')valida(e.target);if(k==='titulo'&&!e.target.value.trim()){e.target.value=ED.d[ED.sec].titulo=CT.base[ED.sec].titulo;cambio()}});
    ed.addEventListener('dragover',function(e){if(e.target.closest('[data-ed-drop]'))e.preventDefault()});
    ed.addEventListener('drop',function(e){var z=e.target.closest('[data-ed-drop]'),f=e.dataTransfer&&e.dataTransfer.files[0];if(!z)return;e.preventDefault();if(f)recibe(/^video/.test(f.type)?'vid':'foto',f,z)});
  }
  function valida(el){var s=ED.sec,v=el.value.trim(),ok=!v||(s==='prensa'?/^https?:\/\/\S+\.\S+$/i.test(v):s==='videos'?ytId(v):igId(v));error(el,ok?'':s==='prensa'?'Copia el enlace completo de la nota, desde https://.':s==='videos'?'Este enlace no es de un video de YouTube. Cópialo desde el botón Compartir del video.':'Este enlace no es de un reel de Instagram. Cópialo desde el botón Compartir del reel.')}
  function abre(sec,sinIr){crea();if(ed.hidden){if(!ED.dirty)abreDatos();ed.hidden=false;document.documentElement.classList.add('ed-on')}ED.it=null;cambiaTab(sec||ED.sec,sinIr);$('#edH').focus({preventScroll:true})}
  function cambiaTab(s,sinIr){ED.sec=s;ED.it=null;ED.cab=false;pinta();if(sinIr||innerWidth<900)return;if(s==='pacientes')setTab('pad');go(IR[s])}
  function cierra(ya){if(ED.dirty&&!ya){ED.fase='cerrar';pie();var b=$('[data-ed-guarda]',ed);if(b)b.focus();return false}ed.hidden=true;ED.fase='';document.documentElement.classList.remove('ed-on');var p=$('[data-ed="'+ED.sec+'"]');if(p)p.focus({preventScroll:true});if(IN&&IN.quiere)IN.ir(IN.quiere);return true}
  function seguro(b,t,fn){if(b._si){b._si=0;fn();return}b._si=1;var o=b.innerHTML;b.textContent=t;setTimeout(function(){if(b._si&&b.isConnected){b._si=0;b.innerHTML=o}},4000)}
  function descarta(){ED.dirty=false;clearTimeout(ED.t);borrador(null);CT.aplica(ED.sav);abreDatos()}

  async function guarda(cerrar){
    for(var a=0;a<SECS.length;a++){var s=SECS[a],gs=s==='videos'?ED.d.videos.grupos.map(function(g){return g.l}):[ED.d[s].lista];
      for(var g=0;g<gs.length;g++)for(var i=0;i<gs[g].length;i++)if(falta(s,gs[g][i])){ED.sec=s;ED.it={g:g,i:i};ED.fase='error:'+falta(s,gs[g][i])+'. Complétalo o quítalo de la lista.';pinta();var c=$(s==='prensa'?{'Falta el titular':'#ed-t','Falta el medio':'#ed-m','Falta el enlace':'#ed-enlace'}[falta(s,gs[g][i])]||'#ed-pag':s==='pacientes'?'#ed-n':(s==='videos'&&!gs[g][i].id||s==='reels'&&!igId(gs[g][i].url))?'#ed-enlace':'#ed-t',ed);if(c){c.setAttribute('aria-invalid','true');c.focus()}return}}
    ED.fase='guardando';pie();
    try{
      if(!CT.listo)throw {t:'Todavía no se cargó lo guardado. Espera unos segundos y vuelve a intentarlo.'};
      for(var j=0;j<SECS.length;j++){var k=SECS[j],n=CT.limpia[k](ED.d[k],CT.base[k]),igual=js(n)===js(CT.base[k]),antes=ED.sav[k]?js(CT.limpia[k](ED.sav[k],CT.base[k])):'';
        if(igual?!antes:js(n)===antes)continue;await escribe(k,igual?null:n);if(igual)delete ED.sav[k];else ED.sav[k]=n}
      ED.dirty=false;clearTimeout(ED.t);borrador(null);CT.aplica(ED.sav);abreDatos();ED.fase='listo';if(cerrar){cierra(true);toast('Cambios guardados')}else pinta('igual')
    }catch(e){if(e.salio){ED.salio=true}ED.fase='error:'+(e.t||(e.code==='invalid_argument'||e.code==='not_granted'?'Tu cuenta no tiene permiso para guardar en este enlace.':e.code==='quota_exceeded'?'Ya no hay espacio para guardar más. Quita algún elemento.':'No se pudo guardar. Revisa tu conexión y vuelve a intentarlo.'));pie()}}

  async function recibe(k,f,zona){
    var x=item(),s=ED.sec,l=$('.ed-up',zona);if(!x||zona.classList.contains('is-w8'))return;zona.classList.add('is-w8');error(zona,'');if(l)l.firstChild.nodeValue=k==='vid'?'Subiendo video…':'Subiendo foto…';
    try{
      if(k==='vid'){if(s!=='reels'||!/^video\/(mp4|webm)$/.test(f.type))throw new Error('Usa un video MP4.');if(f.size>30*1048576)throw new Error('El video pesa más de 30 MB. Usa uno más corto o más liviano.');
        var c=!x.foto&&!(RB[igId(x.url)]||{}).img?await cuadro(f):null;x.vid=await sube(f,function(n){if(l&&l.isConnected)l.firstChild.nodeValue='Subiendo video… '+n+' %'});if(c)x.foto=await sube(c)}
      else{if(f.type&&!/^image\//.test(f.type))throw new Error('Elige una foto JPG o PNG.');x.foto=await sube(await foto(f,x.pag?2400:0));if(s==='animales')x.cred='';if(x.pos)x.pos='50% 50%'}
      cambio();if(item()===x)pinta('igual')
    }catch(e){zona.classList.remove('is-w8');if(l&&l.isConnected)l.firstChild.nodeValue='Elegir otro archivo';error(zona,e.t||e.message&&!e.code?e.t||e.message:'No se pudo subir el archivo. Vuelve a intentarlo.')}}

  function mueve(L,a,b){L.splice(b,0,L.splice(a,1)[0])}
  function grupoDe(el){var g=el.closest('[data-ed-g]').getAttribute('data-ed-g');return g===''?undefined:+g}
  function clic(e){
    var b=e.target.closest('button');if(!b)return;var at=function(n){return b.getAttribute('data-ed-'+n)},x=item(),L;
    if(b.id==='edFo'){if(e.detail===0)return;var r=b.getBoundingClientRect();punto(b,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);return}
    if(b.hasAttribute('data-ed-cierra'))return cierra();
    if(at('tab'))return cambiaTab(at('tab'));
    if(at('abre')){ED.it={g:grupoDe(b),i:+at('abre')};return pinta('[data-ed-vuelve]')}
    if(b.hasAttribute('data-ed-vuelve')){var v=ED.it;ED.it=null;pinta();var o=$('[data-ed-g="'+(v.g===undefined?'':v.g)+'"] [data-ed-abre="'+v.i+'"]',ed);if(o){o.focus({preventScroll:true});o.scrollIntoView({block:'nearest'})}return}
    if(at('mas')!==null){var g=at('mas')===''?undefined:+at('mas');L=lista(g);L[ED.sec==='prensa'?'unshift':'push']({animales:{f:'',t:'',sci:'',k:'',d:'',do:[],dont:[],ani:'nose',pos:'50% 50%',foto:'',cred:''},pacientes:{n:'',sp:'',story:'',pos:'50% 50%',foto:''},videos:{id:'',t:'',foto:''},reels:{url:'',t:'',foto:'',vid:'',solo:false},prensa:{m:'',t:'',d:'',f:'',url:'',foto:'',pag:false,l:''}}[ED.sec]);ED.it={g:g,i:ED.sec==='prensa'?0:L.length-1};cambio();return pinta(ED.sec==='prensa'?'#ed-pag':ED.sec==='videos'||ED.sec==='reels'?'#ed-enlace':ED.sec==='animales'?'#ed-t':'#ed-n')}
    if(b.hasAttribute('data-ed-quita'))return seguro(b,'Toca otra vez para quitarlo',function(){lista(ED.it.g).splice(ED.it.i,1);ED.it=null;cambio();pinta('#edB button')});
    if(b.hasAttribute('data-ed-gm')){ED.d.videos.grupos.push({n:'Lista '+(ED.d.videos.grupos.length+1),l:[]});cambio();return pinta('#ed-g'+(ED.d.videos.grupos.length-1))}
    if(at('gx')!==null)return seguro(b,'¿Quitar con sus videos?',function(){ED.d.videos.grupos.splice(+at('gx'),1);cambio();pinta('igual')});
    if(b.hasAttribute('data-ed-fo0')){x.foto='';if(ED.sec==='animales'){var o0=CT.base.animales.lista.filter(function(y){return y.f===x.f})[0];if(o0){x.pos=o0.pos;x.cred=o0.cred}}cambio();return pinta('igual')}
    if(b.hasAttribute('data-ed-vi0')){x.vid='';cambio();return pinta('igual')}
    if(b.hasAttribute('data-ed-orig'))return seguro(b,'Toca otra vez para confirmar',function(){ED.d[ED.sec]=cp(CT.base[ED.sec]);cambio();pinta()});
    if(b.hasAttribute('data-ed-entra')){borrador(ED.d);ED.dirty=false;location.reload();return}
    if(b.hasAttribute('data-ed-salir')){if(ED.dirty){ED.fase='error:Guarda o descarta los cambios antes de salir.';return pie()}if(IN)return IN.salir();pide('salir',{method:'POST'}).catch(function(){}).then(function(){location.href=P.url});return}
    if(b.hasAttribute('data-ed-equipo'))return IN.equipo();
    if(b.hasAttribute('data-ed-zip'))return zip(b);
    if(at('des')!==null){if(at('des')){descarta();return cierra(true)}return seguro(b,'¿Descartar todo?',function(){descarta();ED.fase='';pinta()})}
    if(at('guarda')!==null)return guarda(at('guarda')==='1')}
  function entra(e){
    var t=e.target,k=t.getAttribute('data-ed-k'),f=t.getAttribute('data-ed-file'),x=item();
    if(f){if(e.type==='change'&&t.files[0]){recibe(f,t.files[0],t.closest('.ed-ph'));t.value=''}return}
    if(e.type==='change'&&t.tagName!=='SELECT')return;
    if(t.hasAttribute('data-ed-gn')){ED.d.videos.grupos[+t.getAttribute('data-ed-gn')].n=t.value;return cambio()}
    if(!k)return;
    if(k==='titulo'||k==='texto'){ED.cab=true;ED.d[ED.sec][k]=t.value;return cambio()}
    if(!x)return;
    if(k==='grupo'){var n=+t.value,L=lista(ED.it.g);if(n===ED.it.g)return;L.splice(ED.it.i,1);ED.d.videos.grupos[n].l.push(x);ED.it={g:n,i:ED.d.videos.grupos[n].l.length-1};return cambio()}
    if(k==='pag'){x.pag=t.value==='1';cambio();return pinta('#ed-pag')}
    if(k==='do'||k==='dont')x[k]=t.value.split('\n');
    else if(k==='enlace'){x._r=t.value;var antes=ED.sec==='prensa'?x.url:ED.sec==='videos'?x.id:igId(x.url),ya;if(ED.sec==='prensa')ya=x.url=/^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(t.value.trim())?t.value.trim():'';else if(ED.sec==='videos')ya=x.id=ytId(t.value);else{x.url=igId(t.value)?t.value.trim():'';ya=igId(x.url)}if(ya||!t.value)error(t,'');cambio();if(ya!==antes&&ya){trae(x,ED.sec,ya);var p=t.selectionStart;pinta('igual');var q=$('#ed-enlace');q.focus();try{q.setSelectionRange(p,p)}catch(er){}}return}
    else x[k]=t.value;
    cambio()}
  function punto(b,a,c){var x=item(),l=function(v){return Math.round(Math.max(0,Math.min(100,v)))};x.pos=l(a)+'% '+l(c)+'%';var i=$('i',b);i.style.left=l(a)+'%';i.style.top=l(c)+'%';cambio()}
  function tecla(e){
    var g=e.target.closest('.ed-g'),d={ArrowUp:-1,ArrowDown:1}[e.key];
    if(g&&d){e.preventDefault();var li=g.closest('li'),ol=li.parentNode,i=$$('li',ol).indexOf(li),j=i+d,gr=grupoDe(li),L=lista(gr);if(j<0||j>=L.length)return;mueve(L,i,j);cambio();pinta('igual');$$('.ed-g',$('[data-ed-g="'+(gr===undefined?'':gr)+'"]',ed))[j].focus();return}
    if(e.target.id==='edFo'&&/^Arrow/.test(e.key)){e.preventDefault();var p=item().pos.split(' ').map(parseFloat);punto(e.target,p[0]+({ArrowLeft:-4,ArrowRight:4}[e.key]||0),p[1]+({ArrowUp:-4,ArrowDown:4}[e.key]||0));return}
    if(e.key==='Escape'){e.stopPropagation();if(ED.it)$('[data-ed-vuelve]',ed).click();else cierra()}}
  /* arrastrar desde los puntos */
  function baja(e){
    var h=e.target.closest('.ed-g');if(!h||e.button>0)return;e.preventDefault();var li=h.closest('li'),ol=li.parentNode,caja=$('#edB'),de=$$('li',ol).indexOf(li),y0=e.clientY,gr=grupoDe(li);
    li.classList.add('is-mv');try{h.setPointerCapture(e.pointerId)}catch(er){}
    function mv(ev){var r=caja.getBoundingClientRect(),s=ev.clientY>r.bottom-50?10:ev.clientY<r.top+50?-10:0,t=caja.scrollTop;if(s){caja.scrollTop+=s;y0-=caja.scrollTop-t}
      var dy=ev.clientY-y0,p=li.previousElementSibling,n=li.nextElementSibling,H;
      while(n&&dy>(H=n.offsetHeight+6)/2){ol.insertBefore(n,li);y0+=H;dy-=H;n=li.nextElementSibling}
      p=li.previousElementSibling;while(p&&dy<-(H=p.offsetHeight+6)/2){ol.insertBefore(p,li.nextSibling);y0-=H;dy+=H;p=li.previousElementSibling}
      li.style.transform='translateY('+dy+'px)'}
    function up(){h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);li.classList.remove('is-mv');li.style.transform='';var a=$$('li',ol).indexOf(li);if(a!==de){mueve(lista(gr),de,a);cambio();pinta('igual')}}
    h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)}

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
      var c={v:1},fs=[],visto={};SECS.forEach(function(k){var n=CT.limpia[k](ED.d[k],CT.base[k]);if(js(n)!==js(CT.base[k]))c[k]=cp(n)});
      async function pasa(x){for(var k in x){var v=x[k];if(v&&typeof v==='object')await pasa(v);else if((k==='foto'||k==='vid')&&/^a:/.test(v)){if(!visto[v]){var bl=await (await fetch(med(v))).blob();var ex={'image/webp':'webp','image/jpeg':'jpg','image/png':'png','video/mp4':'mp4','video/webm':'webm'}[bl.type]||'webp';visto[v]='assets/editor/'+v.slice(2)+'.'+ex;fs.push({n:visto[v],b:new Uint8Array(await bl.arrayBuffer())})}x[k]=visto[v]}}}
      await pasa(c);fs.unshift({n:'contenido.json',b:new TextEncoder().encode(JSON.stringify(c,null,1))});var z=hazZip(fs),nm='contenido-sacha.zip';
      var d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:nm,data:z});
      b.textContent='Descargado'
    }catch(e){b.textContent=e&&e.code==='declined'?o:'No se pudo descargar'}
    b.disabled=false;setTimeout(function(){if(b.isConnected)b.textContent=o},3000)}

  /* ---------- tocar en la web lo que se quiere cambiar ---------- */
  var px=0,py=0;document.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY},true);
  function donde(s,i){var n=-1,L=ED.d[s].lista;for(var j=0;j<L.length;j++){if(s==='animales'?(L[j].t||'').trim():s==='pacientes'?(L[j].n||'').trim():s==='prensa'?!falta(s,L[j]):igId(L[j].url))n++;if(n===i)return {i:j}}}
  document.addEventListener('click',function(e){
    if(!ed||ed.hidden||innerWidth<900||!e.target.closest||e.target.closest('.ed')||Math.abs(e.clientX-px)+Math.abs(e.clientY-py)>8)return;
    var b=e.target.closest('.ph-b[data-sp],[data-rk],[data-yt],[data-np],#pat article'),s,w;if(!b)return;
    if(b.hasAttribute('data-sp')){s='animales';w=donde(s,+b.getAttribute('data-sp'))}
    else if(b.hasAttribute('data-np')){s='prensa';w=donde(s,+b.getAttribute('data-np'))}
    else if(b.hasAttribute('data-rk')){s='reels';w=donde(s,+b.getAttribute('data-rk'))}
    else if(b.hasAttribute('data-yt')){s='videos';var id=b.getAttribute('data-yt');ED.d.videos.grupos.some(function(g,j){return g.l.some(function(x,k){if(x.id===id){w={g:j,i:k};return true}})})}
    else{s='pacientes';var a=$('[data-ap]',b);w=a&&donde(s,+a.getAttribute('data-ap'))}
    if(!w)return;e.preventDefault();e.stopPropagation();ED.sec=s;ED.it=w;pinta('[data-ed-vuelve]')},true);

  /* ---------- botones «Editar» en cada sección, solo dentro del panel ---------- */
  function pon(){SECS.forEach(function(k){var s=$('#'+IR[k]),b=document.createElement('button');b.type='button';b.className='ed-p'+(k==='reels'?' is-dark':'');b.setAttribute('data-ed',k);b.innerHTML=ico('i-edit')+'Editar '+NOM[k].toLowerCase();b.addEventListener('click',function(){abre(k)});s.appendChild(b)})}
  function recupera(){var d=borrador();if(!d)return;try{SECS.forEach(function(k){CT.limpia[k](d[k],CT.base[k])})}catch(e){borrador(null);return}
    ED.d=d;ED.dirty=true;SECS.forEach(function(k){CT.set(k,d[k])});return true}
  addEventListener('beforeunload',function(e){if(ED.dirty){borrador(ED.d);e.preventDefault()}});
  CT.edita=function(c){  /* otra persona del equipo guardó algo mientras el panel está abierto (Claude) */
    if(ED.fase==='guardando')return;var nuevo=js(c)!==js(ED.sav);ED.sav=c;if(ED.dirty)return;CT.aplica(c);if(nuevo&&ed&&!ed.hidden){abreDatos();pinta('igual')}};
  if(P)setInterval(function(){pide('hola').catch(function(){})},240000);  /* mantiene la sesión abierta mientras se edita */

  /* la intranet de Claude abre y cierra el editor desde fuera */
  S.editor={abre:function(){if(!ed||ed.hidden)abre(ED.sec,true)},cierra:function(){return !ed||ed.hidden||cierra()}};
  S.editor.listo=Promise.race([CT.ya,new Promise(function(ok){setTimeout(ok,8000)})]).then(function(){ED.sav=cp(CT.g);pon();var r=recupera();abre(ED.sec,true);if(r){ED.fase='error:Recuperamos los cambios que no habías guardado.';pie()}});
})();

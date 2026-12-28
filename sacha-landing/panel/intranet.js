/* ======================  LA INTRANET DENTRO DE CLAUDE  ======================
   La página lo carga solo cuando quien mira puede editar el artifact; no va en el paquete del hosting.
   Añade el selector «Web pública / Intranet» y muestra las mismas pantallas de panel.php: entrada, panel y equipo.
   Los cambios del panel se guardan de verdad en el artifact. La entrada y el equipo son de muestra: aquí la
   identidad la da la cuenta de Claude, así que no se piden ni se guardan contraseñas. */
(function(){
  var S=window.__sacha;if(!S||S.intranet)return;
  var esc=S.esc,H=document.documentElement,CSS='',dentro=false,hoja,raiz,sel,gente=[{n:'Administración',u:'administracion'}];
  function campo(n,l,o){o=o||{};return '<label for="'+n+'">'+l+'</label><input id="'+n+'" name="'+n+'" type="'+(o.t||'text')+'" autocomplete="off" value="'+esc(o.v||'')+'"'+(o.fijo?' readonly':' required')+(o.ay?' aria-describedby="'+n+'-a"':'')+'>'+(o.ay?'<small id="'+n+'-a">'+o.ay+'</small>':'')}
  function pon(titulo,cuerpo,o){o=o||{};
    raiz.innerHTML='<style>'+CSS+'</style><div class="cuerpo'+(o.ancha?' is-ancha':'')+'"><main><img class="logo" src="assets/logo/sacha-logo.svg" alt="Proyecto Sacha" width="150" height="56"><h1 tabindex="-1">'+titulo+'</h1>'+(o.mal?'<p class="mal" role="alert">'+esc(o.mal)+'</p>':'')+(o.bien?'<p class="bien" role="status">'+esc(o.bien)+'</p>':'')+cuerpo+'</main></div>';
    window.sachaAcceso(raiz);if(hoja.hidden){hoja.hidden=false;[].forEach.call(document.body.children,function(x){if(x!==hoja&&x!==sel&&!x.inert){x.inert=true;x._vp=1}})}
    hoja.scrollTop=0;sel.classList.add('is-hoja');raiz.querySelector('h1').focus({preventScroll:true})}
  function quita(){hoja.hidden=true;raiz.innerHTML='';sel.classList.remove('is-hoja');[].forEach.call(document.body.children,function(x){if(x._vp){x.inert=false;x._vp=0}})}

  function entrada(mal){pon('Panel de Sacha','<p>Entra para cambiar las fotos, los pacientes, los videos, los reels y las noticias de la web.</p><form data-f="entra">'+campo('usuario','Usuario o correo',{v:'administracion',fijo:1})+campo('clave','Contraseña',{t:'password',v:'vista previa',fijo:1})+'<button>Entrar</button></form><p class="nota">Esta es una vista previa: solo toca «Entrar». En la web de la fundación, cada persona del equipo escribe aquí su propio usuario y contraseña.</p>',{mal:mal})}
  function equipo(o){o=o||{};var v=o.v||{};
    pon('Equipo','<p>Solo estas personas pueden cambiar la web.</p><p>Esta página es de muestra: puedes probarla, pero no crea accesos reales ni guarda contraseñas.</p><ul>'+gente.map(function(p,i){return '<li><div><b>'+esc(p.n)+(i?'':' (tú)')+'</b><span>'+esc(p.u)+'</span></div><details><summary>'+(i?'Cambiar acceso':'Cambiar mi contraseña')+'</summary><form data-f="clave"><label>Nueva contraseña<input name="clave" type="password" autocomplete="off" minlength="10" required></label><button>Guardar contraseña</button></form>'+(i?'<form data-f="quita" data-i="'+i+'" data-confirma="¿Seguro? Toca otra vez"><button class="suave">Quitar acceso</button></form>':'')+'</details></li>'}).join('')+'</ul><h2>Añadir a alguien del equipo</h2><form data-f="nueva" novalidate>'+campo('nombre','Nombre',{v:v.nombre})+campo('usuario','Usuario o correo',{v:v.usuario})+campo('clave','Contraseña para empezar',{t:'password',ay:'Al menos 10 caracteres. Podrá cambiarla después.'})+'<button>Añadir</button></form><p class="nota"><button type="button" class="vuelve" data-f="vuelve">Volver al panel</button></p>',Object.assign({ancha:1},o))}
  function nueva(f){var v={nombre:f.nombre.value.trim().slice(0,40),usuario:f.usuario.value.trim().toLowerCase()},c=f.clave.value,mal='';
    if(!v.nombre)mal='Escribe el nombre.';
    else if(!/^[a-z0-9._@+-]{3,80}$/.test(v.usuario))mal='El usuario puede ser un correo o un nombre corto, sin espacios ni tildes.';
    else if(c.length<10)mal='La contraseña debe tener al menos 10 caracteres.';
    else if(gente.some(function(p){return p.u===v.usuario}))mal='Ese usuario ya existe.';
    if(mal)return equipo({mal:mal,v:v});gente.push({n:v.nombre,u:v.usuario});equipo({bien:'Persona añadida. Pásale su usuario y su contraseña.'})}

  /* el editor se carga la primera vez que se entra */
  var ya=null;
  function editor(){return ya||(ya=Promise.all([fetch('panel/editor.css'),fetch('panel/editor.js')].map(function(p){return p.then(function(r){if(!r.ok)throw 0;return r.text()})})).then(function(t){
      var l=document.createElement('style'),s=document.createElement('script');l.textContent=t[0];s.textContent=t[1];document.head.appendChild(l);document.body.appendChild(s);return S.editor.listo}).catch(function(e){ya=null;throw e}))}
  async function entra(){
    var b=raiz.querySelector('form>button');if(b){b.textContent='Entrando…';b.disabled=true}
    try{await editor();dentro=true;H.classList.remove('vp-web');quita();S.editor.abre()}catch(e){entrada('No se pudo abrir el panel. Revisa tu conexión y vuelve a intentarlo.')}}
  function marca(m){sel.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.vp===m))})}
  function ir(m){
    if(m==='intranet'){marca(m);if(!dentro)return entrada();quita();H.classList.remove('vp-web');return S.editor.abre()}
    S.intranet.quiere='';if(dentro&&!S.editor.cierra()){S.intranet.quiere=m;return}   /* cambios sin guardar: el panel pregunta y después sigue */
    marca(m);quita();H.classList.add('vp-web')}

  S.intranet={nombre:'Administración',equipo:function(){equipo()},salir:function(){if(S.editor.cierra()){dentro=false;H.classList.add('vp-web');entrada()}},ir:ir};
  sel=document.createElement('div');sel.className='vp';sel.setAttribute('role','group');sel.setAttribute('aria-label','Vista previa: elige qué ver. Los visitantes no ven este selector');
  sel.innerHTML='<button type="button" data-vp="web" aria-pressed="true">Web pública</button><button type="button" data-vp="intranet" aria-pressed="false">Intranet</button><small>Solo tú lo ves</small>';
  sel.addEventListener('click',function(e){var b=e.target.closest('button');if(b)ir(b.dataset.vp)});
  hoja=document.createElement('div');hoja.className='vp-hoja';hoja.hidden=true;hoja.setAttribute('role','dialog');hoja.setAttribute('aria-label','Intranet de Sacha');hoja.setAttribute('data-lenis-prevent','');
  raiz=hoja.attachShadow({mode:'open'});
  raiz.addEventListener('submit',function(e){e.preventDefault();var f=e.target,k=f.dataset.f;
    if(k==='entra')entra();else if(k==='nueva')nueva(f);else if(k==='clave')equipo({bien:'Contraseña cambiada.'});else if(k==='quita'){gente.splice(+f.dataset.i,1);equipo({bien:'Acceso quitado.'})}});
  raiz.addEventListener('click',function(e){if(e.target.closest('[data-f=vuelve]'))quita()});
  var y0=scrollY;addEventListener('scroll',function(){if(Math.abs(scrollY-y0)<8)return;sel.classList.toggle('is-lejos',scrollY>y0&&scrollY>120);y0=scrollY},{passive:true});

  /* las pantallas de entrada y equipo usan el mismo estilo que panel.php, aislado del de la web */
  S.intranet.listo=Promise.all(['panel/intranet.css','panel/acceso.css','panel/acceso.js'].map(function(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.text()})})).then(function(t){
    var l=document.createElement('style'),s=document.createElement('script');l.textContent=t[0];s.textContent=t[1+1];document.head.appendChild(l);document.body.appendChild(s);
    CSS=t[1].replace(/@font-face\{[^}]*\}/g,'').replace(/(^|[\s},{])body(?=[\s{:,])/g,'$1.cuerpo').replace(/\.\.\/assets/g,'assets')+'\n:host{color:#1F3228}h1:focus{outline:none}input[readonly]{background:#F1F3EF}.vuelve{height:44px;margin:0;padding:0;background:none;color:#1F3228;font:inherit;text-decoration:underline;text-underline-offset:3px}.vuelve:hover{background:none;color:#AF7409}main{padding-bottom:110px}';
    document.body.appendChild(hoja);document.body.appendChild(sel);H.classList.add('vp-web')});
})();

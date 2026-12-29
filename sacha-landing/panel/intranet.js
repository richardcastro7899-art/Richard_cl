/* ======================  LA INTRANET DENTRO DE CLAUDE  ======================
   La página lo carga solo cuando quien mira puede editar el artifact; no va en el paquete del hosting.
   Añade el selector «Web pública / Intranet» y la misma pantalla de entrada de intranet.php; después abre la
   intranet de verdad (panel/editor.js), que guarda en el artifact. La entrada y el equipo son de muestra: aquí la
   identidad la da la cuenta de Claude, así que no se piden ni se guardan contraseñas. */
(function(){
  var S=window.__sacha;if(!S||S.intranet)return;
  var CSS='',dentro=false,hoja,raiz,sel,yo='Eliana Molineros',gente=[{n:yo,u:'eliana',yo:true,adm:true}];
  var t0=Math.round(Date.now()/1000),N=3,msj=[{id:'e1',tipo:'reporte',aut:'nocontestan',f:t0-5400,ok:false,situacion:'Está herido o en peligro',animal:'Ave',lugar:'Ejemplo: parque de Urdesa',gps:'',detalle:'Este es un mensaje de ejemplo.',nombre:'Persona de ejemplo',tel:'099 000 0000'},{id:'e3',tipo:'reporte',aut:'van',f:t0-9000,ok:false,situacion:'Entró a mi casa, patio o techo',animal:'Zarigüeya',lugar:'Ejemplo: Los Ceibos',gps:'',detalle:'Este es un mensaje de ejemplo.',nombre:'Persona de ejemplo',tel:'099 000 0000'},{id:'e2',tipo:'apadrina',f:t0-93600,ok:false,paciente:'Meg',especie:'Ocelote',monto:20,nombre:'Persona de ejemplo',tel:'099 000 0000'}],cop=[];
  function campo(n,l,t,v){return '<label for="'+n+'">'+l+'</label><input id="'+n+'" name="'+n+'" type="'+t+'" autocomplete="off" value="'+v+'" readonly>'}
  function entrada(mal){
    raiz.innerHTML='<style>'+CSS+'</style><div class="cuerpo"><main><img class="logo" src="assets/logo/sacha-logo-oro.svg" alt="Proyecto Sacha" width="150" height="56"><h1 tabindex="-1">Intranet de Sacha</h1>'+(mal?'<p class="mal" role="alert">'+mal+'</p>':'')+'<p>Entra para leer los mensajes de la gente y cambiar los animales, los pacientes, los videos y las noticias de la web.</p><form>'+campo('usuario','Usuario o correo','text','eliana')+campo('clave','Contraseña','password','vista previa')+'<button>Entrar</button></form><p class="nota">Esta es una vista previa: solo toca «Entrar». En la web de la fundación, cada persona del equipo escribe aquí su propio usuario y contraseña.</p></main></div>';
    window.sachaAcceso(raiz);if(hoja.hidden){hoja.hidden=false;[].forEach.call(document.body.children,function(x){if(x!==hoja&&x!==sel&&!x.inert){x.inert=true;x._vp=1}});if(window.__lenis)__lenis.stop()}
    hoja.scrollTop=0;sel.classList.add('is-hoja');raiz.querySelector('h1').focus({preventScroll:true})}
  function quita(){if(hoja.hidden)return;hoja.hidden=true;raiz.innerHTML='';sel.classList.remove('is-hoja');[].forEach.call(document.body.children,function(x){if(x._vp){x.inert=false;x._vp=0}});if(window.__lenis)__lenis.start()}

  /* la intranet se carga la primera vez que se entra */
  var ya=null;
  function editor(){return ya||(ya=Promise.all([fetch('panel/editor.css'),fetch('panel/editor.js')].map(function(p){return p.then(function(r){if(!r.ok)throw 0;return r.text()})})).then(function(t){
      var l=document.createElement('style'),s=document.createElement('script');l.textContent=t[0];s.textContent=t[1];document.head.appendChild(l);document.body.appendChild(s);return S.editor.listo}).catch(function(e){ya=null;throw e}))}
  async function entra(){
    var b=raiz.querySelector('form>button');if(b){b.textContent='Entrando…';b.disabled=true}
    try{dentro=true;await editor();quita();S.editor.abre()}catch(e){dentro=false;entrada('No se pudo abrir la intranet. Revisa tu conexión y vuelve a intentarlo.')}}
  function ir(m){
    sel.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.vp===m))});
    if(m==='intranet'){if(!dentro)return entrada();quita();return S.editor.abre()}
    if(dentro)S.editor.cierra();quita()}

  /* equipo de muestra: responde lo mismo que intranet.php?a=equipo */
  function equipo(d){
    if(d&&d.que!=='quita'&&d.clave.length<10&&d.que==='clave')throw {t:'La contraseña debe tener al menos 10 caracteres.'};
    if(d&&d.que==='nueva'){
      if(!d.nombre)throw {t:'Escribe el nombre.'};
      if(!/^[a-z0-9._@+-]{3,80}$/.test(d.usuario))throw {t:'El usuario puede ser un correo o un nombre corto, sin espacios ni tildes.'};
      if(d.clave.length<10)throw {t:'La contraseña debe tener al menos 10 caracteres.'};
      if(gente.some(function(p){return p.u===d.usuario}))throw {t:'Ese usuario ya existe.'};
      gente.push({n:d.nombre.slice(0,40),u:d.usuario})}
    if(d&&d.que==='quita')gente=gente.filter(function(p){return p.yo||p.u!==d.usuario});
    return {gente:gente,dicho:d?{nueva:'Persona añadida. Pásale su usuario y su contraseña.',quita:'Acceso quitado.',clave:'Contraseña cambiada.'}[d.que]:''}}

  /* mensajes de muestra: los de ejemplo y los que se envíen desde la web pública en esta misma visita */
  function recibe(d){msj.unshift({id:'m'+(++N),tipo:d.tipo,f:Math.round(Date.now()/1000),ok:false,situacion:d.situacion,animal:d.animal,lugar:d.lugar,gps:d.gps,detalle:d.detalle,nombre:d.nombre,tel:d.tel,aut:d.aut,foto:d.foto?URL.createObjectURL(d.foto):'',paciente:d.paciente,especie:d.especie,monto:d.monto});if(S.intranet.avisa)S.intranet.avisa()}
  function mensajes(d){if(d){if(d.que==='borra')msj=msj.filter(function(m){return m.id!==d.id});else msj.forEach(function(m){if(m.id===d.id)m.ok=d.que==='listo'})}return {mensajes:msj.slice()}}
  /* versiones anteriores de esta visita */
  function copia(d,k){cop.unshift({id:'c'+(++N),f:Math.round(Date.now()/1000),n:yo,k:k,d:JSON.parse(JSON.stringify(d))})}
  function copias(id){var c=id&&cop.filter(function(x){return x.id===id})[0];if(id&&!c)throw {t:'Esa versión ya no está.'};if(c)copia(S.CT.g,['todo']);return {copias:cop.slice(0,30),d:c&&JSON.parse(JSON.stringify(c.d))}}

  S.intranet={nombre:yo,equipo:equipo,recibe:recibe,mensajes:mensajes,copia:copia,copias:copias,dentro:function(){return dentro},salir:function(){dentro=false;ir('intranet')},ir:ir};
  sel=document.createElement('div');sel.className='vp';sel.setAttribute('role','group');sel.setAttribute('aria-label','Vista previa: elige qué ver. Los visitantes no ven este selector');
  sel.innerHTML='<button type="button" data-vp="web" aria-pressed="true">Web pública</button><button type="button" data-vp="intranet" aria-pressed="false">Intranet</button><small>Solo tú lo ves</small>';
  sel.addEventListener('click',function(e){var b=e.target.closest('button');if(b)ir(b.dataset.vp)});
  hoja=document.createElement('div');hoja.className='vp-hoja';hoja.hidden=true;hoja.setAttribute('role','dialog');hoja.setAttribute('aria-label','Entrada a la intranet de Sacha');hoja.setAttribute('data-lenis-prevent','');
  raiz=hoja.attachShadow({mode:'open'});raiz.addEventListener('submit',function(e){e.preventDefault();entra()});
  var y0=scrollY;addEventListener('scroll',function(){if(Math.abs(scrollY-y0)<8)return;sel.classList.toggle('is-lejos',scrollY>y0&&scrollY>120);y0=scrollY},{passive:true});

  /* la entrada usa el mismo estilo que intranet.php, aislado del de la web */
  S.intranet.listo=Promise.all(['panel/intranet.css','panel/acceso.css','panel/acceso.js'].map(function(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.text()})})).then(function(t){
    var l=document.createElement('style'),s=document.createElement('script');l.textContent=t[0];s.textContent=t[2];document.head.appendChild(l);document.body.appendChild(s);
    CSS=t[1].replace(/@font-face\{[^}]*\}/g,'').replace(/(^|[\s},{])body(?=[\s{:,])/g,'$1.cuerpo').replace(/\.\.\/assets/g,'assets')+'\n:host{color:#1F3228}h1:focus{outline:none}input[readonly]{background:#F1F3EF}';
    document.body.appendChild(hoja);document.body.appendChild(sel)});
})();

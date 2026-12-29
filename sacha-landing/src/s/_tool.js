/* ======================  ENCONTRÉ UN ANIMAL (guía de acción y a quién llamar)  ======================
   Versión propia de la web III. El orden es el del proceso oficial: primero la autoridad, después Sacha.
   · 911 (ECU 911): emergencias en todo el país. Avisa a la Policía de Medio Ambiente (UPMA) y al Ministerio de Ambiente y Energía.
   · 181 (Municipio de Guayaquil): casos que no son urgentes, solo en la ciudad.
   · Sacha: orienta por WhatsApp si no contestan. El mensaje de la web es lo último: lo recibe enviar.php y se lee en la intranet, en «Mensajes».
   Mover un animal silvestre sin autorización es una infracción (Código Orgánico del Ambiente, art. 317 y 318). */
var WA={n:'096 351 8737',h:'https://wa.me/593963518737'};   /* WhatsApp de Sacha; el enlace también está en body.html */
SITS=[
 {id:'herido',ic:'i-med',c:'#D17A5B',title:'Está herido o en peligro',sub:'Atropellado, atrapado, sangrando o con dificultad para moverse.',urg:'Urgente',sos:true,g:function(q){return 'Hay '+q+' con heridas o en peligro.'},
  do:['Mantén la distancia y no lo persigas: el estrés puede empeorar sus lesiones.','Aleja a perros, gatos y niños, y baja el ruido.','Toma una foto desde lejos y fíjate bien dónde estás: una calle y una referencia.','Llama al 911 y espera a una distancia segura, sin perderlo de vista.'],
  dont:['No le des comida, agua ni leche.','No lo cargues: por miedo puede morder o arañar.','No lo lleves a casa ni intentes curarlo.','No lo traslades por tu cuenta: solo puede hacerlo personal autorizado.']},
 {id:'cria',ic:'i-baby',c:'#AF7409',title:'Es una cría y está sola',sub:'Sin pelo o plumas completas, o llorando, y no ves a la madre.',urg:'Observa antes de llamar',g:function(q){return 'Hay una cría sola. Es '+q+'.'},
  do:['Obsérvala desde lejos un buen rato: su madre puede estar cerca y no se acerca si hay personas.','Aleja a perros, gatos y niños, y evita los ruidos.','Si sigue sola después de un buen rato, llama.','Si está herida o corre peligro (calle, lluvia, perros), llama de inmediato al 911.'],
  dont:['No la alimentes: ni leche, ni agua, ni comida de mascotas.','No la tomes en brazos ni la lleves a casa: muchas veces no está abandonada.','No la conviertas en mascota: la ley lo prohíbe.']},
 {id:'casa',ic:'i-home',c:'#3F5A4F',title:'Entró a mi casa, patio o techo',sub:'Está en un lugar donde no debería estar.',urg:'Evalúa con calma',g:function(q){return 'En mi casa hay '+q+' y no sale.'},
  do:['Dale espacio: casi siempre quiere salir tanto como tú quieres que salga.','Encierra a las mascotas y saca a los niños de la habitación.','Abre puertas o ventanas hacia el exterior, baja el ruido y deja un camino libre.','Si no sale por su cuenta, llama para que vayan por él.'],
  dont:['No lo acorrales ni lo golpees.','No uses insecticidas, humo ni trampas de pegamento.','No lo agarres con las manos.']},
 {id:'trafico',ic:'i-cart',c:'#24362E',title:'Alguien lo tiene o lo vende',sub:'Está en una casa, un local o un anuncio como mascota o producto.',urg:'Denuncia',sos:true,g:function(q){return 'Quiero denunciar tráfico de fauna: alguien tiene o vende '+q+'.'},
  do:['Cuida tu seguridad: no confrontes a la persona.','Si puedes sin riesgo, guarda fotos o capturas: enlace del anuncio, lugar y fecha.','Si está pasando ahora, llama al 911.'],
  dont:['No compres al animal: comprar alimenta el tráfico.','No intentes quitárselo a la persona.','No publiques los datos de la persona.']},
 {id:'libre',ic:'i-eye',c:'#3F5A4F',title:'Lo vi y parece estar bien',sub:'Camina, vuela o descansa, y no está atrapado.',urg:'Sin urgencia',g:function(q){return 'Hay '+q+' cerca de la gente.'},
  do:['Obsérvalo desde lejos y déjalo seguir su camino.','Mantén lejos a tus perros y gatos.','Cuéntales a tus vecinos que no hace falta hacerle daño.'],
  dont:['No lo persigas ni intentes atraparlo.','No le des comida: se acostumbra a las personas.']}
];
ANIS=[
 {id:'mamifero',ic:'i-paw',c:'#AF7409',title:'Mamífero',eg:'zarigüeya, ardilla, murciélago',q:'un mamífero silvestre',do:['Si es una zarigüeya, casi siempre se va sola de noche: déjale un camino libre hacia afuera.'],dont:['No la mates: es inofensiva para las personas.']},
 {id:'ave',ic:'i-leaf',c:'#3F5A4F',title:'Ave',eg:'garrapatero, lechuza, loro',q:'un ave silvestre',do:['Si tiene plumas y salta, sus padres suelen cuidarla desde cerca.'],dont:['No le des agua con jeringa ni pan: puede ahogarse.']},
 {id:'reptil',ic:'i-paw',c:'#AF7409',title:'Iguana o tortuga',eg:'iguana, lagartija, tortuga',q:'un reptil silvestre',do:['Si es una iguana tomando sol, déjala: es normal.'],dont:['No la levantes: puede arañar y morder.']},
 {id:'peligroso',ic:'i-alert',c:'#D17A5B',title:'Serpiente, cocodrilo o caimán',eg:'también si no sabes si es peligroso',q:'un reptil que puede ser peligroso',danger:true,do:['Aléjate y no lo pierdas de vista desde un lugar seguro.','Si está en una habitación, sal y cierra la puerta.'],dont:['No intentes capturar ni matar a una serpiente: no puedes saber si es venenosa.','No te acerques a un cocodrilo ni a la orilla donde está.']},
 {id:'grande',ic:'i-paw',c:'#24362E',title:'Animal grande',eg:'felino, venado, mono, oso hormiguero',q:'un animal silvestre grande',danger:true,do:['Aléjate sin darle la espalda ni correr, y mantén lejos a otras personas.'],dont:['No intentes tocarlo ni acorralarlo: un animal asustado puede defenderse.']},
 {id:'anfibio',ic:'i-leaf',c:'#3F5A4F',title:'Rana o sapo',eg:'casi siempre sigue su camino',q:'un anfibio silvestre',do:['Obsérvalo sin tocarlo: su piel es delicada y puede tener toxinas.'],dont:['No lo lleves a otro lugar.']},
 {id:'nose',ic:'i-info',c:'#AF7409',title:'No sé qué es',eg:'una foto desde lejos ayuda a identificarlo',q:'un animal silvestre',do:['No hace falta saberlo: descríbelo por teléfono o toma una foto desde lejos.'],dont:[]}
];
/* lo que contestó la autoridad: si ya van, el mensaje es solo informativo; si no, el equipo de Sacha lo ve por atender */
var AUT=[['van','Ya van a venir'],['nocontestan','No contestan'],['nopueden','No pueden venir']];
var T;function resetTool(){T={step:0,sit:-1,ani:-1,sp:'',chk:{},msg:false,tried:false,sent:false,busy:false,err:'',f:{type:'',sit:'',aut:'',where:'',gps:'',desc:'',name:'',phone:'',ok:false,photo:'',file:null}}}resetTool();
function reach(){return T.sit<0?0:(T.ani<0?1:3)}
function validPhone(p){return /^[\d\s()+.-]+$/.test(String(p).trim())&&String(p).replace(/\D/g,'').length>=7}
function lookup(l,id){return l.filter(function(x){return x.id===id})[0]||l[0]}
/* ¿911 primero? Con heridas, tráfico o un animal peligroso, sí. Lo demás, en Guayaquil, es para el 181 */
function sos(){return !!(SITS[T.sit].sos||ANIS[T.ani].danger)}
function donde(){return T.f.where.trim().replace(/[.\s]+$/,'')}
function guion(){var s=SITS[T.sit],f=T.f,l=donde(),q=T.sp?'un animal silvestre ('+T.sp.toLowerCase()+')':ANIS[T.ani].q;
  return s.g(q)+(l?' Está en '+l+'.':'')+(f.gps?' Las coordenadas son '+f.gps.replace(',',', ')+'.':'')+(sos()?' ¿Pueden avisar a la Policía de Medio Ambiente?':' ¿Pueden enviar ayuda?')}
function waTxt(){var f=T.f,s=SITS[T.sit];return WA.h+'?text='+encodeURIComponent('Hola, Sacha. '+s.g(T.sp?'un animal silvestre ('+T.sp.toLowerCase()+')':ANIS[T.ani].q)+(donde()?' Está en '+donde()+'.':'')+(f.gps?' https://www.google.com/maps?q='+f.gps:'')+' Necesito orientación.')}

/* entrega un formulario al equipo. En la vista previa de Claude no hay servidor: llega solo a la intranet de muestra */
async function manda(d){
  if(CT.IA){await new Promise(function(ok){setTimeout(ok,500)});var I=window.__sacha&&__sacha.intranet;if(I&&I.recibe){I.recibe(d);return 'muestra'}return 'nadie'}
  var f=new FormData(),r,j={};for(var k in d)if(d[k]){if(k==='foto')f.append(k,d[k],'foto.jpg');else f.append(k,d[k])}
  try{r=await fetch('enviar.php',{method:'POST',body:f})}catch(e){throw {t:'No hay conexión.'}}
  try{j=await r.json()}catch(e){}if(!r.ok||!j.ok)throw {t:r.status===422&&j.error||'No se pudo enviar.'};return 'equipo'}
/* la foto se reduce antes de enviarla: con datos móviles, un mensaje no puede tardar minutos */
async function reduce(f){
  try{var b=await createImageBitmap(f),e=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*e);c.height=Math.round(b.height*e);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
    return await new Promise(function(ok){c.toBlob(ok,'image/jpeg',.82)})}catch(x){return null}}

function stepper(){var L=['Situación','Animal','Qué hacer','Llamar'],r=reach();return '<ol class="tsteps">'+L.map(function(l,i){var cur=T.step===i,done=i<T.step||(T.sent&&i===3);return '<li><button class="'+(done?'done':'')+'" '+(cur?'aria-current="step" ':'')+(i>r||T.busy||T.sent&&i<3?'disabled ':'')+'data-tstep="'+i+'"><span class="n">'+(done?ico('i-check'):(i+1))+'</span><span>'+l+'</span></button></li>'}).join('')+'</ol>'}
function opt(attr,i,o,sub){return '<button class="opt" '+attr+'="'+i+'" style="--c:'+o.c+'"><span class="oi">'+ico(o.ic)+'</span><span><b>'+o.title+'</b><span class="s">'+sub+'</span></span>'+ico('i-arrow')+'</button>'}
function safety(t){return '<div class="safety">'+ico('i-alert')+'<p>'+t+' <a href="tel:911">911</a>.</p></div>'}
function fld(id,label,inner,bad,err,wide){inner=inner.replace(/<(input|textarea) /,'<$1 aria-describedby="'+id+'E"'+(bad?' aria-invalid="true"':'')+' ');return '<div class="fld'+(bad?' bad':'')+(wide?' wide':'')+'"><label for="'+id+'">'+label+'</label>'+inner+'<span class="err" id="'+id+'E" role="alert">'+(bad?err:'')+'</span></div>'}
function lugar(bad){var f=T.f;return fld('rWhere','¿Dónde está el animal?'+(T.msg?' *':''),'<input id="rWhere" maxlength="200" autocomplete="off" placeholder="Calle, sector o referencia" value="'+esc(f.where)+'">'+(navigator.geolocation&&!CT.IA&&window.isSecureContext?'<button type="button" class="t-gps'+(f.gps?' is-on':'')+'" data-gps aria-pressed="'+!!f.gps+'">'+ico(f.gps?'i-check':'i-pin')+'<span>'+(f.gps?'Ubicación añadida':'Usar mi ubicación')+'</span></button>':''),bad,'Indica dónde está el animal',true)}
function num(n,t,d,main){return '<div class="t-num'+(main?' is-main':'')+'"><div><b>'+t+'</b><p>'+d+'</p></div><a href="tel:'+n+'">'+ico('i-phone')+'<span>Llamar al '+n+'</span></a></div>'}
function waBtn(c){return '<a class="btn '+c+'" data-wa href="'+esc(waTxt())+'" target="_blank" rel="noopener">'+ico('i-wa')+'Escribir por WhatsApp</a>'}
function dato(k,v){return v?'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>':''}
function llamar(){
  var s=SITS[T.sit],u=sos(),tr=s.id==='trafico',cel='Gratis, a toda hora y en todo el Ecuador. ';
  return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">'+(tr?'Denúncialo al 911':u?'Llama primero al 911':'¿Estás en Guayaquil? Llama al 181')+'</h3><p class="small">'+(tr?'Ellos avisan a la Policía de Medio Ambiente, que puede actuar en el momento.':'Solo la autoridad puede rescatar y trasladar a un animal silvestre. Después decide a qué centro va, como el nuestro.')+'</p>'+
   '<div class="t-nums">'+(u?num('911','Emergencias',cel+'Avisan a la Policía de Medio Ambiente.',1)+(tr?'':num('181','Si estás en Guayaquil','También puedes llamar al Municipio. La línea es gratuita.')):num('181','En Guayaquil','La línea gratuita del Municipio, que atiende casos de animales silvestres.',1)+num('911','En otro lugar, o si corre peligro',cel))+'</div>'+
   (tr?'<p class="t-note">¿Es un anuncio o ya pasó? Denúncialo en la Fiscalía o en la oficina del Ministerio de Ambiente y Energía de tu provincia.</p>':'')+
   '<div class="t-di">'+lugar(false)+'<div class="t-gu"><h4>Puedes decir esto</h4><p id="rGuion">'+esc(guion())+'</p></div></div>'+
   '<div class="t-sa"><h4>¿No te contestan o tienes dudas?</h4><p>Escríbenos y te orientamos mientras consigues ayuda.</p><div class="ract">'+waBtn('line')+'<button class="linkbtn" type="button" data-tmsg>Dejar un mensaje en la web</button></div></div>'+
   '<div class="ract"><button class="linkbtn" type="button" data-treset>Empezar de nuevo</button></div></div>'}
function enviado(){var f=T.f,van=f.aut==='van';
  return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">Gracias por avisar, '+esc(f.name.trim().split(/\s+/)[0])+'</h3><p class="t-ok">'+(T.sent==='equipo'?(van?'El equipo de Sacha ya lo sabe. Quédate a distancia del animal hasta que lleguen.':'Tu mensaje ya está con el equipo de Sacha. Si pueden orientarte, te escribirán o te llamarán. Mientras tanto, vuelve a intentar con el '+(sos()?'911':'181')+'.'):T.sent==='muestra'?'Vista previa: el mensaje ya aparece en la intranet, en «Mensajes». En la web de la fundación le llega así al equipo.':'Vista previa: este mensaje no le llega a nadie. En la web de la fundación lo recibe el equipo de Sacha.')+'</p>'+
   (van?'':'<div class="ract"><a class="btn urg" href="tel:'+(sos()?'911':'181')+'">'+ico('i-phone')+'Llamar al '+(sos()?'911':'181')+'</a>'+waBtn('line')+'</div>')+
   '<dl class="sumbox">'+dato('Situación',esc(lookup(SITS,f.sit).title))+dato('Animal',esc(T.sp||lookup(ANIS,f.type).title))+dato('Ubicación',esc(f.where)||'La de tu teléfono')+dato('Descripción',esc(f.desc.trim()))+dato('Contacto',esc(f.name)+', '+esc(f.phone))+'</dl>'+(f.photo?'<img class="photo-prev on" src="'+f.photo+'" alt="La foto que enviaste">':'')+'<div class="ract"><button class="linkbtn" data-treset>Empezar de nuevo</button></div></div>'}
function formu(){var f=T.f,t=T.tried,n=sos()?'911':'181';
  return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">Deja un mensaje al equipo</h3>'+safety('Este mensaje no reemplaza la llamada y puede que tardemos en leerlo. Si no has llamado, llama primero al').replace(/911/g,n)+'<form id="repForm" novalidate>'+
   '<fieldset class="t-rs'+(t&&!f.aut?' bad':'')+'"><legend>¿Qué te dijeron en el 911 o en el 181? *</legend><div>'+AUT.map(function(a){return '<label><input type="radio" name="rAut" value="'+a[0]+'"'+(f.aut===a[0]?' checked':'')+' aria-describedby="rAutE"><span>'+a[1]+'</span></label>'}).join('')+'</div><span class="err" id="rAutE" role="alert">'+(t&&!f.aut?'Elige una respuesta':'')+'</span></fieldset><div class="fgrid">'+
   lugar(t&&!f.where.trim()&&!f.gps)+
   fld('rDesc','Descripción (opcional)','<textarea id="rDesc" maxlength="1000" placeholder="Cómo se ve, cuántos son, hace cuánto lo viste">'+esc(f.desc)+'</textarea>',false,'',true)+
   fld('rPhoto','Foto (opcional)','<span class="t-up"><input id="rPhoto" type="file" accept="image/*"><span aria-hidden="true">'+ico('i-camera')+'<span id="rPhotoT">'+(f.photo?'Cambiar foto':'Elegir foto')+'</span></span></span><img class="photo-prev'+(f.photo?' on':'')+'" id="photoPrev" alt="La foto que elegiste"'+(f.photo?' src="'+f.photo+'"':'')+'>',false,'',true)+
   fld('rName','Tu nombre *','<input id="rName" maxlength="80" autocomplete="name" value="'+esc(f.name)+'">',t&&!f.name.trim(),'Escribe tu nombre')+
   fld('rPhone','Tu teléfono *','<input id="rPhone" type="tel" inputmode="tel" maxlength="30" autocomplete="tel" value="'+esc(f.phone)+'">',t&&!validPhone(f.phone),'Escribe un teléfono, por ejemplo 099 123 4567')+
   '</div><input class="t-web" id="rWeb" name="web" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="consent'+(t&&!f.ok?' bad':'')+'"><input type="checkbox" id="rOk"'+(f.ok?' checked':'')+'><span>Acepto que la fundación use estos datos solo para atender este caso.</span></label>'+
   (T.err?'<div class="t-err" role="alert"><p><b>'+esc(T.err)+'</b> Tus datos siguen aquí. Vuelve a intentarlo o escríbenos por WhatsApp.</p></div>':'')+
   '<div class="ract"><button class="btn urg" type="submit"'+(T.busy?' disabled':'')+'>'+(T.busy?'Enviando…':T.err?'Volver a enviar':'Enviar mensaje')+'</button><button class="linkbtn" type="button" data-tstep="3"'+(T.busy?' disabled':'')+'>Volver a los números</button></div></form></div>'}
function toolBody(){
  if(T.step===0)return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">¿Qué está pasando?</h3>'+safety('¿Hay personas en riesgo o es una emergencia? Llama ya al')+(T.ani>=0?'<p class="small">Animal elegido: <b>'+esc(T.sp||ANIS[T.ani].title)+'</b>. <button class="linkbtn" data-tstep="1">Cambiar</button></p>':'')+'<div class="opts">'+SITS.map(function(s,i){return opt('data-sit',i,s,s.sub)}).join('')+'</div></div>';
  if(T.step===1)return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">¿Qué tipo de animal es?</h3><div class="opts">'+ANIS.map(function(a,i){return opt('data-ani',i,a,a.eg)}).join('')+'</div><div class="ract"><button class="linkbtn" data-tstep="0">Cambiar la situación</button></div></div>';
  if(T.step===2){var s=SITS[T.sit],a=ANIS[T.ani],d=s.do.concat(a.do),n=s.dont.concat(a.dont),u=sos(),bien=s.id==='libre'&&!u;
    return '<div class="tbody"><span class="urgtag'+(u||s.id==='cria'?'':' is-ok')+'">'+(u&&!s.sos?'Mantén la distancia':s.urg)+'</span><h3 class="tq" id="tq" tabindex="-1">'+s.title+' <small>'+esc(T.sp||a.title)+'</small></h3>'+
     (bien?'<p class="t-bien">'+ico('i-check')+'<span>No hace falta llamar a nadie: vive cerca de ti.</span></p>':u&&!s.sos?safety(s.id==='libre'?'Si está cerca de casas o de gente, llama al':'Puede ser peligroso. Aléjate y llama al'):'')+
     '<div class="rcols"><div class="rbox"><h4>Haz esto</h4>'+d.map(function(x,i){return '<button class="chk" role="checkbox" aria-checked="'+!!T.chk['d'+i]+'" data-chk="d'+i+'"><i>'+ico('i-check')+'</i><span>'+esc(x)+'</span></button>'}).join('')+'</div><div class="rbox dont"><h4>No hagas esto</h4><ul class="nox">'+n.map(function(x){return '<li>'+ico('i-x')+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul></div></div><div class="ract">'+(bien?'<button class="btn urg" type="button" data-drclose>Entendido</button><button class="linkbtn" data-tstep="3">Ver a quién llamar si algo cambia</button>':'<button class="btn urg" data-tstep="3">A quién llamar '+ico('i-arrow')+'</button><button class="btn line" data-copyguide>Copiar guía</button><button class="linkbtn" data-treset>Empezar de nuevo</button>')+'</div></div>'}
  return T.sent?enviado():T.msg?formu():llamar()}
var SAY=[['Primero, respira.','Cuéntame qué está pasando y te explico qué hacer.'],['Ya casi.','Con el tipo de animal ajusto las indicaciones.'],['Con calma.','Sigue los pasos y marca los que ya hiciste.'],['Que te ubiquen rápido.','Di dónde está con una calle y una referencia.']];
function renderTool(focus){$('#tmain').innerHTML=stepper()+toolBody();var m=T.sent?['¡Gracias por avisar!','Mantén la distancia hasta que alguien te indique qué hacer.']:T.step===3&&T.msg?['Cuéntanos.','Lo leeremos para orientarte.']:SAY[T.step];$('#guide').innerHTML=sacha(T.sent?'gracias':['curiosa','curiosa','cuidadora','alerta'][T.step],{alt:''})+'<p><b>'+m[0]+'</b>'+m[1]+'</p>';if(focus){var q=$('#tq');if(q)q.focus({preventScroll:true});var d=$('#toolDr');if(d)d.scrollTop=0}}
/* lo que se escribe entra al momento en «Puedes decir esto» y en el mensaje de WhatsApp */
function alDia(){var g=$('#rGuion');if(g)g.textContent=guion();$$('#tmain [data-wa]').forEach(function(a){a.href=waTxt()})}
document.addEventListener('click',function(e){if(T.sent&&e.target.closest('[data-open-tool]'))resetTool()},true);   /* al volver a abrirlo empieza uno nuevo */
document.addEventListener('click',function(e){var el;
  if((el=e.target.closest('[data-sit]'))){T.sit=+el.getAttribute('data-sit');T.chk={};T.sent=T.msg=false;T.step=T.ani>=0?2:1;renderTool(true);return}
  if((el=e.target.closest('[data-ani]'))){T.ani=+el.getAttribute('data-ani');T.sp='';T.chk={};T.sent=T.msg=false;T.step=2;renderTool(true);return}
  if((el=e.target.closest('[data-tstep]'))){var n=+el.getAttribute('data-tstep');if(n<=reach()&&!T.busy){T.step=n;T.msg=false;T.err='';renderTool(true)}return}
  if(e.target.closest('[data-tmsg]')){T.msg=true;T.tried=false;T.f.type=ANIS[T.ani].id;T.f.sit=SITS[T.sit].id;renderTool(true);return}
  if((el=e.target.closest('[data-chk]'))){var k=el.getAttribute('data-chk');T.chk[k]=!T.chk[k];el.setAttribute('aria-checked',!!T.chk[k]);return}
  if(e.target.closest('[data-treset]')){resetTool();renderTool(true);return}
  if((el=e.target.closest('[data-gps]'))){if(T.f.gps){T.f.gps='';el.classList.remove('is-on');el.setAttribute('aria-pressed','false');el.innerHTML=ico('i-pin')+'<span>Usar mi ubicación</span>';alDia();return}
    var tx=$('span',el);tx.textContent='Buscando…';navigator.geolocation.getCurrentPosition(function(p){T.f.gps=p.coords.latitude.toFixed(5)+','+p.coords.longitude.toFixed(5);el=$('[data-gps]');if(el){el.classList.add('is-on');el.setAttribute('aria-pressed','true');el.innerHTML=ico('i-check')+'<span>Ubicación añadida</span>';var lb=el.closest('.fld.bad');if(lb)limpio(lb)}alDia()},function(){tx.textContent='Usar mi ubicación';toast('No se pudo leer tu ubicación. Escríbela, por favor.')},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});return}
  if(e.target.closest('[data-copyguide]')){var s=SITS[T.sit],a=ANIS[T.ani];copy(['Qué hacer si encuentras un animal silvestre: '+s.title+', '+(T.sp||a.title),'','HAZ ESTO'].concat(s.do.concat(a.do).map(function(x){return '- '+x}),['','NO HAGAS ESTO'],s.dont.concat(a.dont).map(function(x){return '- '+x}),['','A QUIÉN LLAMAR','- 911: emergencias, en todo el Ecuador.','- 181: Municipio de Guayaquil, si no es urgente.','- Si no te contestan, WhatsApp de Proyecto Sacha: '+WA.n+'.']).join('\n'),'Guía copiada');return}
});
document.addEventListener('input',function(e){var m={rWhere:'where',rDesc:'desc',rName:'name',rPhone:'phone'}[e.target.id];if(m)T.f[m]=e.target.value;if(m==='where')alDia();var b=e.target.closest('.fld.bad');if(b&&e.target.value.trim()&&(m!=='phone'||validPhone(T.f.phone))&&(e.target.id!=='apTel'||validPhone(e.target.value)))limpio(b)});
function limpio(b){b.classList.remove('bad');var i=$('[aria-invalid]',b),x=$('.err',b);if(i)i.removeAttribute('aria-invalid');if(x)x.textContent=''}   /* el error se va apenas se corrige */
document.addEventListener('change',function(e){if(e.target.name==='rAut'){T.f.aut=e.target.value;var rb=e.target.closest('.bad');if(rb)limpio(rb)}if(e.target.id==='rOk'){T.f.ok=e.target.checked;if(T.f.ok)e.target.closest('.consent').classList.remove('bad')}if(e.target.id==='rPhoto'){var file=e.target.files&&e.target.files[0],pv=$('#photoPrev');if(T.f.photo)URL.revokeObjectURL(T.f.photo);T.f.file=null;if(file&&file.type.indexOf('image/')===0){T.f.file=file;T.f.photo=URL.createObjectURL(file);pv.src=T.f.photo;pv.classList.add('on')}else{T.f.photo='';pv.classList.remove('on');pv.removeAttribute('src');if(file){toast('Elige una foto JPG o PNG');e.target.value=''}}$('#rPhotoT').textContent=T.f.photo?'Cambiar foto':'Elegir foto'}});
document.addEventListener('submit',async function(e){if(e.target.id!=='repForm')return;e.preventDefault();if(T.busy)return;var f=T.f,yo=T,web=$('#rWeb').value;
  if(!(f.aut&&(f.where.trim()||f.gps)&&f.name.trim()&&validPhone(f.phone)&&f.ok)){T.tried=true;T.err='';renderTool(false);var b=$('#repForm .bad input');if(b)b.focus();return}
  T.tried=false;T.err='';T.busy=true;renderTool(false);
  try{
    var foto=f.file?await reduce(f.file):null;if(f.file&&!foto){f.file=null;f.photo='';toast('La foto no se pudo leer: enviamos el mensaje sin ella')}
    T=yo;yo.sent=await manda({tipo:'reporte',situacion:lookup(SITS,f.sit).title,animal:yo.sp||lookup(ANIS,f.type).title,aut:f.aut,lugar:f.where.trim(),gps:f.gps,detalle:f.desc.trim(),nombre:f.name.trim(),tel:f.phone.trim(),foto:foto,web:web})
  }catch(x){yo.err=x&&x.t||'No se pudo enviar.'}
  yo.busy=false;if(T!==yo)return;renderTool(!yo.err);if(yo.err){var z=$('#repForm [type=submit]');if(z){z.focus({preventScroll:true});z.scrollIntoView({block:'center'})}}});

/* consejos por especie: los usa la ficha de cada animal (s/_page.js). «ani» la enlaza con la guía */
var FICHAS=[
 {id:'zarigueya',ani:'mamifero',do:['Déjale un camino libre hacia afuera: casi siempre se aleja sola de noche.','Aleja a perros, gatos y niños.','Si está herida o es una cría sola en peligro, llama al 911.'],dont:['No la mates: es inofensiva para las personas.','No la alimentes ni la lleves a casa.']},
 {id:'iguana',ani:'reptil',do:['Obsérvala desde lejos: tomar sol es normal.','Si está herida o en la vía, llama al 911.'],dont:['No la persigas ni la agarres: puede arañar y morder.','No la alimentes ni la lleves a casa.']},
 {id:'serpiente',ani:'peligroso',do:['Mantente a distancia y no la pierdas de vista.','Aleja a niños y mascotas.','Llama de inmediato al 911.'],dont:['No intentes capturarla ni matarla: no puedes saber si es venenosa.','No te acerques a mirarla de cerca.']},
 {id:'cocodrilo',ani:'peligroso',do:['Mantén distancia del agua y de la orilla.','Si está cerca de casas o de gente, llama de inmediato al 911.'],dont:['No te acerques ni intentes moverlo.','No lo alimentes ni te tomes fotos con él.']},
 {id:'mono',ani:'grande',do:['Aléjate sin darle la espalda ni correr, y mantén lejos a otras personas.','Llama al 911 y di dónde está, con una calle y una referencia.'],dont:['No intentes tocarlo ni acorralarlo: un animal asustado puede defenderse.','No le des comida.']},
 {id:'ocelote',ani:'grande',do:['Aléjate sin darle la espalda ni correr.','Llama de inmediato al 911.'],dont:['No intentes tocarlo ni acorralarlo.','No lo conviertas en mascota: la ley lo prohíbe.']},
 {id:'aves',ani:'ave',do:['Si tiene plumas y salta, sus padres suelen cuidarla desde cerca: observa de lejos.','Si no tiene plumas o está herida, llama al 911. En Guayaquil, también al 181.'],dont:['No le des agua con jeringa ni pan: puede ahogarse.','No compres aves silvestres.']},
 {id:'perezoso',ani:'grande',do:['Si está en el suelo o en la vía, mantén lejos a perros y personas.','Llama al 911 y di dónde está, con una calle y una referencia.'],dont:['No lo cargues ni lo subas a un árbol por tu cuenta: tiene garras fuertes.','No te tomes fotos con él ni lo alimentes.']},
 {id:'lechuza',ani:'ave',do:['Si está en el suelo y no vuela, llama al 911. En Guayaquil, también al 181.','Mantén lejos a gatos y perros.'],dont:['No la persigas ni la asustes con luz o ruido.','No le des comida ni agua.']},
 {id:'caiman',ani:'peligroso',do:['Aléjate del agua y de la orilla.','Si está cerca de casas o de gente, llama al 911.'],dont:['No intentes atraparlo ni moverlo.','No lo tengas como mascota: es fauna silvestre protegida.']},
 {id:'sapo',ani:'anfibio',do:['Déjalo seguir su camino: suele irse solo.','Aleja a perros y gatos: pueden intoxicarse si lo muerden.'],dont:['No lo agarres con las manos.','No lo lastimes ni le eches sal o químicos.']}
];
var FI=-1;function closeFicha(){}

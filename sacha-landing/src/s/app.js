(function(){
'use strict';

/* ======================  CONTENIDO EDITABLE  ======================
   VIDEOS: ruta del .mp4 de cada pieza (vacío = vista de maqueta). PODCAST: pega el ID de YouTube de cada episodio
   (lo que va después de «v=») y se reproduce incrustado en esta página. NETS: URL de cada red; mientras esté
   vacía, los botones avisan que el enlace está por conectar. Los ánimos de Sacha están en moods.js. */
var VIDEOS={hero:['assets/video/hero.mp4','assets/video/hero.webm'],sacha:'',caps:['','','','','','','','']};
var MOCK_SECONDS=8, YEAR_COST=350000;
var NETS={
 instagram:{name:'Instagram',ab:'IG',c:'#D17A5B',t:'#1B1210',url:'',handle:'@proyectosacha · por confirmar',what:'Fotos y reels del día a día del rescate.'},
 tiktok:{name:'TikTok',ab:'TT',c:'#24362E',t:'#F4EFE6',url:'',handle:'@proyectosacha · por confirmar',what:'Las cápsulas cortas: cada capítulo en vertical.'},
 youtube:{name:'YouTube',ab:'YT',c:'#D9B97A',t:'#24362E',url:'',handle:'Canal por confirmar',what:'El podcast completo y los videos largos.'},
 facebook:{name:'Facebook',ab:'FB',c:'#3F5A4F',t:'#F4EFE6',url:'https://www.facebook.com/ProyectoSacha',handle:'Proyecto Sacha',what:'Comunidad, avisos de rescate y liberaciones.'}
};
var PODCAST=[{n:1,title:'Tema por definir',guest:'Invitado/a por confirmar',yt:''},{n:2,title:'Tema por definir',guest:'Invitado/a por confirmar',yt:''}];

var NAV=[['Guía de campo','guia'],['Videos','videos'],['Proceso','proceso'],['Sacha','sacha'],['Participa','participa']];
/* Sacha habla: cada dato lleva su ánimo y el color de su lámina (fondo, colina) */
var MEET=[
 {m:'alegre',bg:['#F4EFE6','#D9B97A'],t:'¡Hola! Soy <b>Sacha</b>, una cría de ocelote rescatada en 2018. Mi historia dio nombre a la fundación.'},
 {m:'curiosa',bg:['#3F5A4F','#CBEFD4'],t:'«Sacha» significa «selva» en kichwa. Pero la fundación está en la costa: Guayaquil y Santa Elena.'},
 {m:'guino',bg:['#CBEFD4','#F4EFE6'],t:'Cada caso se coordina con el Ministerio del Ambiente y la Unidad de Policía de Medio Ambiente.'},
 {m:'cuidadora',bg:['#F4EFE6','#D17A5B'],t:'Cada animal que llega recibe atención médica, trámites, traslado y meses de cuidado.'},
 {m:'orgullosa',bg:['#3F5A4F','#D9B97A'],t:'Desde 2018 se han rescatado, recuperado o reubicado más de 3.500 animales <span style="font-weight:400">(cifra de inicios de 2023)</span>.'},
 {m:'dormida',bg:['#AF7409','#D9B97A'],t:'Los ocelotes son nocturnos: de día descanso. Tú sigue bajando, lo mejor viene en las cápsulas.'}
];
var FACTS=[['Especie','Ocelote · Leopardus pardalis'],['Llegó en','Junio de 2018, desde Vinces'],['Su nombre','«Sacha»: selva, en kichwa'],['Vive en',null]];
var STORY=[
 'Sacha, una cría de ocelote de unos diez días de vida, llegó en junio de 2018 a manos de la Dra. Eliana Molineros. Estaba a la venta en una tienda de Vinces, en poder de traficantes de fauna silvestre.',
 'No pudo regresar a su hábitat, pero su historia dio origen a la Fundación Proyecto Sacha, que hoy rehabilita fauna del Guayas y la devuelve a su medio.'
];
var STORY_SRC=[['Vistazo','https://www.vistazo.com/estilo-de-vida/sostenibilidad/sacha-el-ocelote-que-no-pudo-regresar-a-su-habitat-pero-inspiro-un-enorme-proyecto-CE1336316'],['Primicias','https://www.primicias.ec/noticias/tecnologia/sacha-ocelote-espacio-cuidar-fauna-silvestre/']];
var SEDES=[
 {n:'01',kind:'Centro urbano',name:'Guayaquil',pin:'Guayaquil',desc:'Recepción médica y rescates urbanos.',pos:[74.17,42.62],dy:-32,q:'Guayaquil, Ecuador'},
 {n:'02',kind:'Centro rural',name:'Santa Elena',pin:'Centro rural',desc:'Rehabilitación y liberación. Ubicación referencial: sector Chanduy.',pos:[54.71,52.0],dy:34,q:'Chanduy, Santa Elena, Ecuador'}
];
var MREF=[{name:'Santa Elena',pos:[17.12,45.11]}];

/* cápsulas: 8 en 3 ejes */
var EJES=[{name:'Convivencia',pat:'selva'},{name:'Identidad',pat:'felino'},{name:'Operatividad',pat:'reptil'}];
var CAPS=[
 {tab:0,pre:'Mitos sobre la',title:'zarigüeya',dur:58,desc:'Lo que crees saber y por qué no es una amenaza.',m:'sacha-dato',net:'tiktok',ph:'zarigueya2'},
 {tab:0,pre:'Encontré una cría:',title:'¿qué hago?',dur:72,desc:'Primeros pasos antes de llamar al equipo.',m:'sacha-rescate',net:'instagram',ph:'aves2'},
 {tab:0,pre:'Convivir con fauna',title:'en la ciudad',dur:65,desc:'Hábitos simples para coexistir.',m:'sacha-saluda',net:'tiktok',ph:'ardilla'},
 {tab:1,pre:'Todo sobre',title:'quiénes somos',dur:90,desc:'El equipo y lo que nos mueve.',m:'sacha-saluda',net:'instagram',ph:'mono2'},
 {tab:1,pre:'Un día en',title:'Proyecto Sacha',dur:70,desc:'Turnos, protocolos y cuidado diario.',m:'sacha-dato',net:'tiktok',ph:'perezoso'},
 {tab:2,pre:'Rescate',title:'en campo',dur:100,desc:'Cómo se contiene a un animal sin dañarlo.',m:'sacha-rescate',net:'instagram',ph:'serpiente2'},
 {tab:2,pre:'Traslado a',title:'Santa Elena',dur:75,desc:'Logística y cuidados durante el viaje.',m:'sacha-saluda',net:'tiktok',ph:'pelicano'},
 {tab:2,pre:'Rehabilitación',title:'y liberación',dur:85,desc:'El día en que vuelve a su hábitat.',m:'sacha-donar',net:'instagram',ph:'manglar'}
];
var STEPS=[
 {pat:'felino',plate:'arena',mood:'cuidadora',title:'Recepción médica',icon:'i-med',who:'Equipo veterinario',text:'Evaluación clínica inmediata y estabilización. Reciben los mismos exámenes que un perro o un gato, porque necesitan los mismos cuidados.',cap:8,ph:'tamandua'},
 {pat:'manchas',plate:'menta',mood:'curiosa',title:'Gestión legal',icon:'i-doc',who:'Ministerio del Ambiente · Policía de Medio Ambiente',text:'Cada ingreso se informa a la autoridad ambiental y la liberación se coordina con ella.',cap:6,ph:'aves'},
 {pat:'selva',plate:'selva',mood:'explora',title:'Logística y traslado',icon:'i-truck',who:'Guayaquil → Santa Elena',text:'Vehículos, combustible y personal para llevar al animal al centro rural. Mientras espera, sigue necesitando cuidados.',cap:7,ph:'pelicano2'},
 {pat:'rayas',plate:'terra',mood:'orgullosa',title:'Rehabilitación y liberación',icon:'i-leaf',who:'Centro rural · Santa Elena',text:'Cuidado prolongado, a veces durante meses, hasta devolverlo a su hábitat.',cap:8,ph:'manglar2'}
];
var ALLIES=['Ministerio del Ambiente','Unidad de Policía de Medio Ambiente','Universidades, por convenio'];
var DO=['Mantén la distancia y no lo persigas: el estrés puede empeorar sus lesiones.','Aleja a perros, gatos y niños, y baja el ruido.','Toma una foto desde lejos y anota la ubicación exacta.','Avisa al equipo de rescate.'];
var DONT=['No lo alimentes: ni comida, ni agua, ni leche.','No lo traslades por tu cuenta sin la indicación del equipo.','No lo conviertas en mascota: la tenencia de fauna silvestre está regulada.','No lo agarres con las manos desnudas.'];
var FAQS=[
 ['¿Las zarigüeyas son peligrosas?','No. Son inofensivas y ayudan a controlar plagas; que transmitan la rabia es un mito. <button class="link" data-cap="0">Mira la cápsula 1</button>'],
 ['¿Qué hago si encuentro una cría sola?','Obsérvala desde lejos un buen rato: su madre puede estar cerca y no se acerca si hay personas. Si está en peligro inmediato, avisa. <button class="link" data-cap="1">Mira la cápsula 2</button>'],
 ['¿Qué pasa con el animal después del rescate?','Pasa por atención médica, trámites legales, traslado y un periodo de rehabilitación. Cuando está listo, vuelve a su hábitat.'],
 ['¿Puedo visitar los centros?','No. Por seguridad no recibimos visitas ni voluntarios externos: resguardamos animales que llegan de incautaciones y allanamientos. Trabajamos con universidades mediante convenios.']
];

var SITS=[
 {id:'herido',ic:'i-med',c:'#D17A5B',title:'Está herido o en peligro',sub:'Atropellado, atrapado, sangrando o con dificultad para moverse.',urg:'Urgente · avisa ya',
  do:['Mantén la distancia y no lo persigas: el estrés puede empeorar sus lesiones.','Aleja a perros, gatos y niños, y baja el ruido.','Toma una foto o un video corto desde lejos y anota la ubicación exacta.','Avisa al equipo de inmediato. Si te lo indican, cúbrelo con una tela y déjalo en una caja ventilada, oscura y tranquila.'],
  dont:['No le des comida, agua ni leche.','No lo cargues con las manos desnudas: por miedo puede morder o arañar.','No lo lleves a casa ni intentes curarlo.','No lo traslades por tu cuenta sin la indicación del equipo.']},
 {id:'cria',ic:'i-baby',c:'#AF7409',title:'Es una cría y está sola',sub:'Sin pelo o plumas completas, o llorando, y no ves a la madre.',urg:'Prioritario',
  do:['Obsérvala desde lejos un buen rato: su madre puede estar cerca y no se acerca si hay personas.','Aleja a perros, gatos y niños, y evita los ruidos.','Si está en peligro inmediato (calle, lluvia, depredadores), avisa de inmediato.','Toma una foto y anota la hora, el lugar y cuántas crías hay.'],
  dont:['No la alimentes: ni leche, ni agua, ni comida de mascotas.','No la tomes en brazos ni la lleves a casa: muchas veces no está abandonada.','No la conviertas en mascota: la tenencia de fauna silvestre está regulada por ley.']},
 {id:'casa',ic:'i-home',c:'#3F5A4F',title:'Entró a mi casa, patio o techo',sub:'Está en un lugar donde no debería estar.',urg:'Evalúa con calma',
  do:['Dale espacio: casi siempre quiere salir tanto como tú quieres que salga.','Encierra a las mascotas y saca a los niños de la habitación.','Abre puertas o ventanas hacia el exterior, baja el ruido y deja un camino libre.','Si no sale por su cuenta, toma una foto desde lejos y avisa al equipo.'],
  dont:['No lo acorrales ni lo golpees.','No uses insecticidas, humo ni trampas de pegamento.','No lo agarres con las manos.']},
 {id:'trafico',ic:'i-cart',c:'#24362E',title:'Alguien lo tiene o lo vende',sub:'Está en una casa, un local o un anuncio como mascota o producto.',urg:'Denuncia',
  do:['Cuida tu seguridad: no confrontes a la persona.','Si puedes sin riesgo, guarda fotos o capturas: enlace del anuncio, lugar y fecha.','Reporta con los datos que tengas. La fundación informa a la Unidad de Policía de Medio Ambiente y al Ministerio del Ambiente.'],
  dont:['No compres al animal: comprar alimenta el tráfico.','No intentes quitárselo a la persona.','No publiques datos de la persona antes de reportar.']}
];
var ANIS=[
 {id:'mamifero',ic:'i-paw',c:'#AF7409',title:'Mamífero',eg:'zarigüeya, ardilla, murciélago',do:['Si es una zarigüeya, casi siempre se aleja sola de noche: déjale un camino libre hacia afuera.'],dont:['No la mates: es inofensiva para las personas.']},
 {id:'ave',ic:'i-leaf',c:'#3F5A4F',title:'Ave',eg:'garrapatero, lechuza, loro',do:['Si tiene plumas y salta, sus padres suelen cuidarla desde cerca; si no tiene plumas o está herida, avisa.'],dont:['No le des agua con jeringa ni pan: puede ahogarse.']},
 {id:'reptil',ic:'i-alert',c:'#D17A5B',title:'Reptil',eg:'iguana, serpiente, cocodrilo, tortuga',danger:true,do:['Si es una serpiente, mantente a distancia y no la pierdas de vista hasta que llegue el equipo.'],dont:['No intentes capturar ni matar a una serpiente: no puedes saber si es venenosa.','No te acerques a un cocodrilo ni a la orilla donde está.']},
 {id:'grande',ic:'i-paw',c:'#24362E',title:'Animal grande',eg:'felino, venado, mono, oso hormiguero',danger:true,do:['Aléjate sin darle la espalda ni correr, y mantén lejos a otras personas.'],dont:['No intentes tocarlo ni acorralarlo: un animal asustado puede defenderse.']},
 {id:'anfibio',ic:'i-leaf',c:'#3F5A4F',title:'Anfibio',eg:'rana, sapo',do:['Obsérvalo sin tocarlo: su piel es delicada y absorbe lo que toca.'],dont:['No lo agarres con las manos secas ni lo lleves a otro lugar.']},
 {id:'nose',ic:'i-info',c:'#AF7409',title:'No sé qué es',eg:'una foto desde lejos ayuda a identificarlo',do:['No hace falta saberlo: una foto desde lejos ayuda al equipo a identificarlo.'],dont:[]}
];
var AMTS=[10,25,50,100];
var BANK=[['Banco','Banco Internacional'],['Cuenta corriente','1400625249'],['A nombre de','Fundación Proyecto Sacha'],['RUC','0993242721001'],['Correo','donaciones@proyectosacha.org']];
/* ======================  UTILIDADES  ====================== */
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,sysReduced=reduced;
/* «Reducir movimiento» del sistema apaga todas las animaciones. En equipos de trabajo suele venir activado; el aviso de abajo permite verlas igual. */
function animForced(){var v='';try{v=localStorage.getItem('sachaAnim')||''}catch(e){}if(!v){try{v=sessionStorage.getItem('sachaAnim')||''}catch(e){}}if(!v&&/sachaAnim=1/.test(window.name||''))v='1';return v==='1'}
if(reduced&&(window.SACHA_ALWAYS_ANIM||animForced())){reduced=false;document.documentElement.classList.add('anim-on')}
function forceAnim(){try{localStorage.setItem('sachaAnim','1')}catch(e){}try{sessionStorage.setItem('sachaAnim','1')}catch(e){}window.name=(window.name||'')+' sachaAnim=1';location.reload()}
if(sysReduced&&reduced){(function(){var st=document.createElement('style');st.textContent='.moask{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:150;display:flex;align-items:center;gap:12px;max-width:min(460px,calc(100% - 24px));padding:10px 10px 10px 16px;border-radius:12px;background:#13201A;color:#fff;font:14px/1.35 system-ui,sans-serif;box-shadow:0 14px 40px -10px rgba(0,0,0,.5)}.moask button{flex:none;height:36px;padding:0 16px;border:0;border-radius:8px;background:#D9B97A;color:#13201A;font:600 14px system-ui,sans-serif;cursor:pointer}.moask button:hover{background:#fff}';document.head.appendChild(st);var d=document.createElement('div');d.className='moask';d.setAttribute('role','status');d.innerHTML='<span>Tu equipo tiene «Reducir movimiento» activado, por eso no se ven las animaciones.</span><button type="button">Activar animaciones</button>';d.querySelector('button').addEventListener('click',forceAnim);document.body.appendChild(d)})()}
var canIO='IntersectionObserver' in window;
if(!reduced&&canIO)document.documentElement.classList.add('js');
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(s){s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function ico(id){return '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>'}
function money(n){return '$'+Math.round(n).toLocaleString('es-EC')}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('show')},2600)}
function copy(txt,msg){function ok(){toast(msg||'Copiado')}function fb(){var a=document.createElement('textarea');a.value=txt;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){toast('Selecciona el texto y cópialo')}a.remove()}try{navigator.clipboard.writeText(txt).then(ok,fb)}catch(e){fb()}}
function validMail(m){return /^\S+@\S+\.\S+$/.test(m)}
function follow(k,cls){var n=NETS[k];return '<a class="btn '+(cls||'line')+' sm" href="'+(n.url||'#redes')+'" target="'+(n.url?'_blank':'_self')+'" rel="noopener" data-follow="'+k+'">Seguir en '+n.name+' '+ico('i-ext')+'</a>'}
function cover(o){
  return '<div class="cv"><div class="pt" style="background-image:url(assets/patterns/tone-sage-'+(o.pat||'felino')+'.svg)"></div>'+(o.meta?'<span class="meta">'+esc(o.meta)+'</span>':'')+'<div class="tt"><small>'+esc(o.pre)+'</small><b>'+esc(o.title)+'</b></div>'+(o.m?'<img class="pm" src="assets/mascot/'+o.m+'.webp" alt="" loading="lazy">':'')+'</div>';
}

document.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.getAttribute('data-go'))}
  var f=e.target.closest('[data-follow]');if(f&&!NETS[f.getAttribute('data-follow')].url){e.preventDefault();toast('Enlace de '+NETS[f.getAttribute('data-follow')].name+' por conectar')}
  var n=e.target.closest('[data-noop]');if(n){e.preventDefault();toast('Enlace por conectar')}
  var c=e.target.closest('[data-copy-num]');if(c){var v=c.getAttribute('data-copy-num');copy(v,v+' copiado')}
  if(e.target.closest('[data-open-tool]'))openTool();
  var cp=e.target.closest('[data-cap]');if(cp){openStory(+cp.getAttribute('data-cap'))}
});
var pad2=function(n){return String(n).padStart(2,'0')};
/* ======================  REPRODUCTOR (maqueta con tiempo simulado o video real)  ====================== */
var ICON_PLAY='<svg class="ic" viewBox="0 0 24 24"><use href="#i-play"/></svg>',ICON_PAUSE='<svg class="ic" viewBox="0 0 24 24"><use href="#i-pause"/></svg>';
var PLAYERS=[];
function Player(root,o){
  var P={item:null,on:false,t:0};
  function paint(){var i=$('.track i',root),tm=$('time',root),b=$('.pp',root);if(!i)return;root.classList.toggle('playing',P.on);i.style.width=(P.t/MOCK_SECONDS*100)+'%';tm.textContent=fmt(P.item.dur*P.t/MOCK_SECONDS)+' / '+fmt(P.item.dur);b.innerHTML=P.on?ICON_PAUSE:ICON_PLAY}
  function end(){
    P.on=false;paint();if(o.onEnd&&o.onEnd(P.item))return;
    var n=NETS[P.item.net],ec=$('.endcard',root);if(!ec)return;
    ec.innerHTML=sacha('orgullosa',{alt:''})+'<b>La historia continúa en '+n.name+'</b><p>'+esc(n.what)+'</p><div class="row">'+follow(P.item.net,'pri')+'<button class="btn line sm" data-again>Ver otra vez</button></div>';ec.hidden=false;
  }
  P.load=function(item,play){
    P.item=item;P.on=false;P.t=0;root.classList.remove('playing');
    if(item.srcs.length){
      root.innerHTML='<div class="stage"><video controls playsinline preload="metadata" poster="assets/video/hero-poster.jpg">'+srcTags(item.srcs)+'</video></div><div class="endcard" hidden></div>';
      var v=$('video',root);v.addEventListener('ended',end);if(play){var p=v.play();if(p&&p.catch)p.catch(function(){})}
    }else{
      root.innerHTML='<div class="stage">'+item.cover+'<span class="badge">Video pendiente · vista de maqueta</span><button class="bigplay" data-pp aria-label="Reproducir">'+ico('i-play')+'</button></div><div class="controls"><button class="pp" data-pp aria-label="Reproducir o pausar">'+ICON_PLAY+'</button><div class="track" data-seek><div><i></i></div></div><time>0:00 / '+fmt(item.dur)+'</time></div><div class="endcard" hidden></div>';
      if(play){P.on=true;paint()}
    }
  };
  P.tick=function(){if(!P.on||!P.item||P.item.srcs.length)return;P.t+=.1;if(P.t>=MOCK_SECONDS){P.t=MOCK_SECONDS;end()}else paint()};
  root.addEventListener('click',function(e){
    if(e.target.closest('[data-pp]')){$('.endcard',root).hidden=true;if(P.t>=MOCK_SECONDS)P.t=0;P.on=!P.on;paint();return}
    if(e.target.closest('[data-again]')){$('.endcard',root).hidden=true;P.t=0;P.on=true;paint();return}
    var s=e.target.closest('[data-seek]');if(s){var rc=s.getBoundingClientRect();P.t=Math.max(0,Math.min(.99,(e.clientX-rc.left)/rc.width))*MOCK_SECONDS;paint()}
  });
  PLAYERS.push(P);return P;
}
function srcTags(a){return a.map(function(u){return '<source src="'+esc(u)+'" type="video/'+(/\.webm$/.test(u)?'webm':'mp4')+'">'}).join('')}
setInterval(function(){PLAYERS.forEach(function(p){p.tick()})},100);
/* ======================  REPORTAR: GUÍA DE ACCIÓN (se abre bajo demanda)  ====================== */

var T;function resetTool(){T={step:0,sit:-1,ani:-1,chk:{},tried:false,sent:false,f:{type:'',sit:'',where:'',desc:'',name:'',phone:'',ok:false,photo:''}}}resetTool();
function reach(){return T.sit<0?0:(T.ani<0?1:3)}
function validPhone(p){return String(p).replace(/\D/g,'').length>=7}
function lookup(l,id){return l.filter(function(x){return x.id===id})[0]||l[0]}
function stepper(){var L=['Situación','Animal','Qué hacer','Avisar'],r=reach();return '<ol class="tsteps">'+L.map(function(l,i){var cur=T.step===i,done=i<T.step||(T.sent&&i===3);return '<li><button class="'+(done?'done':'')+'" '+(cur?'aria-current="step" ':'')+(i>r?'disabled ':'')+'data-tstep="'+i+'"><span class="n">'+(done?ico('i-check'):(i+1))+'</span><span>'+l+'</span></button></li>'}).join('')+'</ol>'}
function opt(attr,i,o,sub){return '<button class="opt" '+attr+'="'+i+'" style="--c:'+o.c+'"><span class="oi">'+ico(o.ic)+'</span><span><b>'+o.title+'</b><span class="s">'+sub+'</span></span>'+ico('i-arrow')+'</button>'}
function safety(t){return '<div class="safety">'+ico('i-alert')+'<p>'+(t||'Tu seguridad va primero. Si hay riesgo para personas (un animal agresivo, una serpiente cerca de niños, un cocodrilo en la vía pública), llama al')+' <button data-copy-num="911" aria-label="Copiar 911">911</button>.</p></div>'}
function fld(id,label,inner,bad,err,wide){return '<div class="fld'+(bad?' bad':'')+(wide?' wide':'')+'"><label for="'+id+'">'+label+'</label>'+inner+'<span class="err" role="alert">'+err+'</span></div>'}
function toolBody(){
  if(T.step===0)return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">¿Qué está pasando?</h3>'+(T.ani>=0?'<p class="small">Tipo de animal elegido: <b>'+ANIS[T.ani].title+'</b>. <button class="linkbtn" data-tstep="1">Cambiar</button></p>':'')+'<div class="opts">'+SITS.map(function(s,i){return opt('data-sit',i,s,s.sub)}).join('')+'</div>'+safety()+'</div>';
  if(T.step===1)return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">¿Qué tipo de animal es?</h3><div class="opts">'+ANIS.map(function(a,i){return opt('data-ani',i,a,a.eg)}).join('')+'</div><div class="ract"><button class="linkbtn" data-tstep="0">← Cambiar la situación</button></div></div>';
  var s=SITS[T.sit],a=ANIS[T.ani],f=T.f,t=T.tried;
  if(T.step===2){var d=s.do.concat(a.do),n=s.dont.concat(a.dont);return '<div class="tbody"><span class="urgtag">'+s.urg+'</span><h3 class="tq" id="tq" tabindex="-1">'+s.title+' · '+a.title+'</h3>'+(a.danger?safety('Si hay riesgo para personas, llama primero al'):'')+'<div class="rcols"><div class="rbox"><h4>Haz esto</h4>'+d.map(function(x,i){return '<button class="chk" role="checkbox" aria-checked="'+!!T.chk['d'+i]+'" data-chk="d'+i+'"><i>'+ico('i-check')+'</i><span>'+esc(x)+'</span></button>'}).join('')+'</div><div class="rbox dont"><h4>No hagas esto</h4><ul class="nox">'+n.map(function(x){return '<li>'+ico('i-x')+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul></div></div><div class="ract"><button class="btn urg" data-tstep="3">Reportar este caso '+ico('i-arrow')+'</button><button class="btn line" data-copyguide>Copiar guía</button><button class="linkbtn" data-treset>Empezar de nuevo</button></div></div>'}
  if(T.sent)return '<div class="tbody"><span class="urgtag" style="color:var(--accent)">Reporte preparado</span><h3 class="tq" id="tq" tabindex="-1">Gracias por avisar, '+esc(f.name.trim().split(/\s+/)[0])+'</h3><dl class="sumbox"><div><dt>Situación</dt><dd>'+esc(lookup(SITS,f.sit).title)+'</dd></div><div><dt>Animal</dt><dd>'+esc(lookup(ANIS,f.type).title)+'</dd></div><div><dt>Ubicación</dt><dd>'+esc(f.where)+'</dd></div>'+(f.desc.trim()?'<div><dt>Descripción</dt><dd>'+esc(f.desc)+'</dd></div>':'')+'<div><dt>Contacto</dt><dd>'+esc(f.name)+' · '+esc(f.phone)+'</dd></div></dl>'+(f.photo?'<img class="photo-prev on" src="'+f.photo+'" alt="Foto adjunta">':'')+'<div class="ract"><button class="btn pri" data-copyrep>'+ico('i-copy')+'Copiar reporte</button><button class="btn line" data-treset>Nuevo reporte</button></div><p class="proto-note">Maqueta: el reporte aún no llega a la fundación. Copia el texto y compártelo por sus canales. Si hay riesgo para personas, llama al 911.</p></div>';
  return '<div class="tbody"><h3 class="tq" id="tq" tabindex="-1">Avisa al equipo</h3><p class="small">Llena lo que sepas. Lo mínimo es dónde está y cómo contactarte.</p><form id="repForm" novalidate><div class="fgrid">'+
   fld('rWhere','¿Dónde está? *','<input id="rWhere" placeholder="Calle, sector o referencia" value="'+esc(f.where)+'">',t&&!f.where.trim(),'Indica dónde está',true)+
   fld('rDesc','Descripción (opcional)','<textarea id="rDesc" placeholder="Cómo se ve, cuántos son, hace cuánto lo viste">'+esc(f.desc)+'</textarea>',false,'',true)+
   fld('rPhoto','Foto (opcional)','<input id="rPhoto" type="file" accept="image/*"><img class="photo-prev'+(f.photo?' on':'')+'" id="photoPrev" alt="Vista previa"'+(f.photo?' src="'+f.photo+'"':'')+'>',false,'',true)+
   fld('rName','Tu nombre *','<input id="rName" autocomplete="name" value="'+esc(f.name)+'">',t&&!f.name.trim(),'Escribe tu nombre')+
   fld('rPhone','Tu teléfono *','<input id="rPhone" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(f.phone)+'">',t&&!validPhone(f.phone),'Teléfono no válido')+
   '</div><label class="consent'+(t&&!f.ok?' bad':'')+'" style="margin-top:14px"><input type="checkbox" id="rOk"'+(f.ok?' checked':'')+'><span>Acepto que la fundación use estos datos solo para atender este caso.</span></label><div class="ract" style="margin-top:16px"><button class="btn urg" type="submit">Preparar reporte</button><button class="linkbtn" type="button" data-tstep="2">← Volver a la guía</button></div></form><p class="proto-note">Maqueta: por ahora el reporte no se envía.</p></div>';
}
var SAY=[['Primero, respira.','Cuéntame qué está pasando y te explico qué hacer.'],['Ya casi.','Con el tipo de animal ajusto las indicaciones.'],['Con calma.','Sigue los pasos y marca los que ya hiciste.'],['Un último paso.','Con estos datos el equipo te ubica más rápido.']];
function renderTool(focus){$('#tmain').innerHTML=stepper()+toolBody();var m=T.sent?['¡Gracias por avisar!','Ya hiciste lo más importante. Copia el reporte y compártelo con el equipo.']:SAY[T.step];$('#guide').innerHTML=sacha(T.sent?'gracias':['curiosa','curiosa','cuidadora','alerta'][T.step],{alt:''})+'<p><b>'+m[0]+'</b>'+m[1]+'</p>';if(focus){var q=$('#tq');if(q)q.focus({preventScroll:true});var r=$('#tmain').getBoundingClientRect();if(r.top<70||r.top>innerHeight*.5)window.scrollTo({top:r.top+scrollY-90,behavior:reduced?'auto':'smooth'})}}
document.addEventListener('click',function(e){var el;
  if((el=e.target.closest('[data-sit]'))){T.sit=+el.getAttribute('data-sit');T.chk={};T.sent=false;T.step=T.ani>=0?2:1;renderTool(true);return}
  if((el=e.target.closest('[data-ani]'))){T.ani=+el.getAttribute('data-ani');T.chk={};T.sent=false;T.step=2;renderTool(true);return}
  if((el=e.target.closest('[data-tstep]'))){var n=+el.getAttribute('data-tstep');if(n<=reach()){T.step=n;if(n===3){T.f.type=ANIS[T.ani].id;T.f.sit=SITS[T.sit].id}renderTool(true)}return}
  if((el=e.target.closest('[data-chk]'))){var k=el.getAttribute('data-chk');T.chk[k]=!T.chk[k];el.setAttribute('aria-checked',!!T.chk[k]);return}
  if(e.target.closest('[data-treset]')){resetTool();renderTool(true);return}
  if(e.target.closest('[data-copyguide]')){var s=SITS[T.sit],a=ANIS[T.ani];copy(['Qué hacer si encuentras un animal silvestre · '+s.title+' · '+a.title,'','HAZ ESTO'].concat(s.do.concat(a.do).map(function(x,i){return (i+1)+'. '+x}),['','NO HAGAS ESTO'],s.dont.concat(a.dont).map(function(x){return '- '+x}),['','Si hay riesgo para personas, llama al 911.']).join('\n'),'Guía copiada');return}
  if(e.target.closest('[data-copyrep]')){var f=T.f;copy(['REPORTE DE FAUNA SILVESTRE · Proyecto Sacha','Fecha: '+new Date().toLocaleString('es-EC'),'Situación: '+lookup(SITS,f.sit).title,'Animal: '+lookup(ANIS,f.type).title,'Ubicación: '+f.where.trim(),'Descripción: '+(f.desc.trim()||'—'),'Contacto: '+f.name.trim()+' · '+f.phone.trim()].join('\n'),'Reporte copiado');return}
});
document.addEventListener('input',function(e){var m={rWhere:'where',rDesc:'desc',rName:'name',rPhone:'phone'}[e.target.id];if(m)T.f[m]=e.target.value});
document.addEventListener('change',function(e){if(e.target.id==='rOk')T.f.ok=e.target.checked;if(e.target.id==='rPhoto'){var file=e.target.files&&e.target.files[0],pv=$('#photoPrev');if(T.f.photo&&T.f.photo.indexOf('blob:')===0)URL.revokeObjectURL(T.f.photo);if(file&&file.type.indexOf('image/')===0){T.f.photo=URL.createObjectURL(file);pv.src=T.f.photo;pv.classList.add('on')}else{T.f.photo='';pv.classList.remove('on');pv.removeAttribute('src');if(file){toast('Elige una imagen (JPG o PNG)');e.target.value=''}}}});
document.addEventListener('submit',function(e){if(e.target.id!=='repForm')return;e.preventDefault();var f=T.f,ok=f.where.trim()&&f.name.trim()&&validPhone(f.phone)&&f.ok;if(ok){T.sent=true;T.tried=false}else T.tried=true;renderTool(false);if(ok){var q=$('#tq');if(q)q.focus({preventScroll:true})}else{var b=$('#repForm .bad input')||$('#repForm .consent.bad input');if(b)b.focus()}});
var SD=0;
function renderMap(){
  var box=$('#mapbox');$$('.mpin,.mref',box).forEach(function(n){n.remove()});
  MREF.forEach(function(r){var d=document.createElement('div');d.className='mref';d.style.left=r.pos[0]+'%';d.style.top=r.pos[1]+'%';d.innerHTML='<i></i><span>'+r.name+'</span>';box.appendChild(d)});
  SEDES.forEach(function(d,i){var b=document.createElement('button');b.className='mpin';b.style.left=d.pos[0]+'%';b.style.top=d.pos[1]+'%';b.style.setProperty('--dy',d.dy+'px');b.setAttribute('aria-pressed',SD===i);b.setAttribute('data-sede',i);b.setAttribute('aria-label','Sede: '+d.pin);b.innerHTML='<i></i><span>'+d.pin+'</span>';box.appendChild(b)});
  $('#sedes').innerHTML=SEDES.map(function(d,i){return '<div class="sede'+(SD===i?' on':'')+'"><span class="k">Sede '+d.n+' · '+d.kind+'</span><h3><button data-sede="'+i+'">'+d.name+'</button></h3><span>'+d.desc+'</span><span class="meta"><span>Dirección y horario: por confirmar</span></span><a class="btn line sm" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(d.q)+'" target="_blank" rel="noopener">Ver zona en Google Maps '+ico('i-ext')+'</a></div>'}).join('')+'<div class="callout">'+ico('i-info')+'<span>Por seguridad no recibimos visitas en los centros: resguardamos animales que llegan de incautaciones y allanamientos.</span></div>';
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-sede]');if(b){SD=+b.getAttribute('data-sede');renderMap()}});


var FICHAS=[
 {id:'zarigueya',grupo:'Mamífero',v:'a',photo:'zarigueya',pat:'manchas',tab:'selva',pre:'Todo sobre las',name:'zarigüeyas',art:'una',single:'zarigüeya',state:'importante',mood:'guino',ani:'mamifero',cap:0,
  dato:'Marsupial nocturno que come insectos, frutas, carroña y pequeños animales. Ayuda a controlar plagas y a dispersar semillas.',src:['UTPL','https://noticias.utpl.edu.ec/printpdf/node/3592'],
  myth:['Es peligrosa y transmite la rabia.','Es inofensiva. Que transmita la rabia es un mito.'],
  do:['Déjale un camino libre hacia afuera: casi siempre se aleja sola de noche.','Aleja a perros, gatos y niños.','Si está herida o es una cría sola en peligro, avisa al equipo.'],dont:['No la mates: es inofensiva para las personas.','No la alimentes ni la lleves a casa.']},
 {id:'iguana',grupo:'Reptil',v:'d',photo:'iguana',pat:'reptil',tab:'terra',pre:'Todo sobre las',name:'iguanas',art:'una',single:'iguana',state:'importante',mood:'curiosa',ani:'reptil',cap:2,
  dato:'La iguana verde es herbívora. Se la ve en parques y orillas tomando sol: mirarla de lejos también es respetarla.',
  do:['Obsérvala desde lejos: tomar sol es normal.','Si está herida o en la vía, avisa con una foto y la ubicación.'],dont:['No la persigas ni la agarres: puede arañar y morder.','No la alimentes ni la lleves a casa.']},
 {id:'serpiente',grupo:'Reptil',v:'c',photo:'serpiente',pre:'',name:'¡Serpientes!',art:'una',single:'serpiente',state:'serpiente',mood:'alerta',ani:'reptil',cap:5,
  dato:'La boa no es venenosa: atrapa a sus presas por constricción, sobre todo roedores y aves. Pero a simple vista no puedes saber qué serpiente es.',
  do:['Mantente a distancia y no la pierdas de vista hasta que llegue el equipo.','Aleja a niños y mascotas.','Avisa de inmediato con una foto desde lejos.'],dont:['No intentes capturarla ni matarla: no puedes saber si es venenosa.','No te acerques a mirarla de cerca.']},
 {id:'cocodrilo',grupo:'Reptil',v:'d',photo:'cocodrilo',pat:'selva',tab:'selva',pre:'Todo sobre los',name:'cocodrilos',art:'un',single:'cocodrilo',state:'urgente',mood:'alerta',ani:'reptil',cap:5,
  dato:'El cocodrilo de la costa vive en manglares y estuarios del golfo de Guayaquil. Siempre estuvo aquí: la ciudad llegó después.',
  do:['Mantén distancia del agua y de la orilla.','Avisa de inmediato: es un animal peligroso. Si hay riesgo para personas, llama al 911.'],dont:['No te acerques ni intentes moverlo.','No lo cargues ni te tomes fotos con él.']},
 {id:'mono',grupo:'Mamífero',v:'d',photo:'mono',pat:'selva',tab:'selva',pre:'Todo sobre los',name:'monos aulladores',art:'un',single:'mono',state:'urgente',mood:'cuidadora',ani:'grande',cap:1,
  dato:'El mono aullador de la costa se oye mucho antes de verse. La fundación ha atendido ejemplares con desnutrición y lesiones.',src:['El Universo','https://www.eluniverso.com/guayaquil/comunidad/fauna-ocelote-bebe-mono-aullador-proyecto-sacha-guayaquil-guayas-dos-mangas-nota/'],
  do:['Aléjate sin darle la espalda ni correr, y mantén lejos a otras personas.','Avisa al equipo con una foto y la ubicación exacta.'],dont:['No intentes tocarlo ni acorralarlo: un animal asustado puede defenderse.','No le des comida.']},
 {id:'ocelote',grupo:'Felino',v:'b',photo:'ocelote',pre:'Todo sobre los',name:'ocelotes',art:'un',single:'ocelote',state:'importante',mood:'orgullosa',ani:'grande',cap:3,
  dato:'Felino manchado y nocturno. Sacha, el rostro de la fundación, es un ocelote. La mascotización y los perros sueltos lo ponen en riesgo.',src:['Vistazo','https://www.vistazo.com/estilo-de-vida/sostenibilidad/meg-la-bebe-ocelote-en-peligro-por-la-quema-de-plantaciones-y-mascotizacion-CK6972334'],
  do:['Aléjate sin darle la espalda ni correr.','Avisa de inmediato al equipo.'],dont:['No intentes tocarlo ni acorralarlo.','No lo conviertas en mascota: la tenencia de fauna silvestre está regulada.']},
 {id:'rana',grupo:'Anfibio',v:'a',photo:'rana',pre:'Todo sobre las',name:'ranas',art:'una',single:'rana',state:'dato',mood:'curiosa',ani:'anfibio',cap:2,
  dato:'Los anfibios tienen la piel delicada: absorben lo que tocan. Mirarlos sin manipularlos es lo mejor para ellos.',
  do:['Obsérvala sin tocarla.','Si está en un lugar peligroso, avisa al equipo.'],dont:['No la agarres con las manos secas ni la lleves a otro lugar.']},
 {id:'aves',grupo:'Ave',v:'c',photo:'aves',pat:'rayas',tab:'terra',pre:'Todo sobre las',name:'aves',art:'un',single:'ave',state:'importante',mood:'guino',ani:'ave',cap:2,
  dato:'Garrapateros, lechuzas de campanario y loros conviven con la ciudad. Muchos loros son víctimas del tráfico: comprar alimenta el negocio.',
  do:['Si tiene plumas y salta, sus padres suelen cuidarla desde cerca: observa de lejos.','Si no tiene plumas o está herida, avisa.'],dont:['No le des agua con jeringa ni pan: puede ahogarse.','No compres aves silvestres.']},
 {id:'perezoso',grupo:'Mamífero',v:'a',photo:'perezoso',pat:'selva',pre:'Todo sobre los',name:'perezosos',art:'un',single:'perezoso',state:'importante',mood:'cuidadora',ani:'grande',cap:7,
  dato:'Pasan casi toda su vida en los árboles y bajan muy poco. En el suelo se mueven con dificultad: por eso los cables, las vías y los perros son un peligro para ellos.',
  do:['Si está en el suelo o en la vía, mantén lejos a perros y personas.','Avisa al equipo con una foto y la ubicación exacta.'],dont:['No lo cargues ni lo subas a un árbol por tu cuenta: tiene garras fuertes.','No te tomes fotos con él ni lo alimentes.']},
 {id:'lechuza',grupo:'Ave',v:'d',photo:'lechuza',pat:'rayas',pre:'Todo sobre las',name:'lechuzas',art:'una',single:'lechuza',state:'dato',mood:'dormida',ani:'ave',cap:2,
  dato:'La lechuza de campanario caza de noche y se alimenta sobre todo de roedores: es una aliada contra las plagas. Suele anidar en techos y construcciones.',
  do:['Si está en el suelo y no vuela, cúbrela con una tela y avisa al equipo.','Mantén lejos a gatos y perros.'],dont:['No la persigas ni la asustes con luz o ruido.','No le des comida ni agua.']},
 {id:'caiman',grupo:'Reptil',v:'b',photo:'caiman',pre:'Todo sobre los',name:'caimanes',art:'un',single:'caimán',state:'urgente',mood:'alerta',ani:'reptil',cap:5,
  dato:'El caimán de anteojos vive en ríos, lagunas y pantanos. Es más pequeño que el cocodrilo, pero también puede morder: siempre a distancia.',
  do:['Aléjate del agua y de la orilla.','Avisa al equipo. Si hay riesgo para personas, llama al 911.'],dont:['No intentes atraparlo ni moverlo.','No lo tengas como mascota: es fauna silvestre protegida.']},
 {id:'sapo',grupo:'Anfibio',v:'c',photo:'sapo',pre:'Todo sobre los',name:'sapos',art:'un',single:'sapo',state:'dato',mood:'curiosa',ani:'anfibio',cap:2,
  dato:'El sapo de caña aparece en patios y jardines, sobre todo cuando llueve. Su piel tiene glándulas con toxinas: no lo toques y aleja a tus mascotas.',
  do:['Déjalo seguir su camino: suele irse solo.','Aleja a perros y gatos: pueden intoxicarse si lo muerden.'],dont:['No lo agarres con las manos.','No lo lastimes ni le eches sal o químicos.']}
];
var STATE={importante:{t:'¡Importante!',bg:'#D9B97A',fg:'#24362E'},urgente:{t:'¡Urgente!',bg:'#D17A5B',fg:'#1B1210'},serpiente:{t:'¡Serpiente!',bg:'#3F5A4F',fg:'#F4EFE6'},dato:{t:'Dato',bg:'#CBEFD4',fg:'#24362E'}};

/* ======================  FICHA: ¡Encontraste una…!  ====================== */
var FI=-1,fLast=null;
function fichaHTML(f,i){
  var st=STATE[f.state];
  var p=PH[f.photo],art='<img class="ph" src="'+p.src+'" alt="" style="object-position:'+(p.pos||'50% 50%')+'"><span class="credit">'+credit(p)+'</span>';
  return '<div class="fhead" style="--sb:'+st.bg+';--sf:'+st.fg+'">'+art+'<span class="stag">'+st.t+'</span><button class="fclose" id="fClose" aria-label="Cerrar la ficha">'+ico('i-close')+'</button>'+sacha(f.mood,{alt:''})+'<div class="ft"><small>Encontraste '+f.art+'…</small><h2 id="fTitle">'+(f.state==='serpiente'?'¡'+f.single+'!':f.single)+'</h2></div></div>'+
   '<div class="fbody"><p class="fdato">'+esc(f.dato)+(f.src?' <cite>Fuente: <a href="'+f.src[1]+'" target="_blank" rel="noopener">'+f.src[0]+'</a></cite>':'')+'</p>'+
   (f.myth?'<div class="fmyth"><div><span class="tag">Mito</span><q>'+esc(f.myth[0])+'</q></div><div><span class="tag">Realidad</span><p>'+esc(f.myth[1])+'</p></div></div>':'')+
   '<div class="fcols"><div class="rbox"><h4>Haz esto</h4><ul class="nox yes">'+f.do.map(function(x){return '<li>'+ico('i-check')+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul></div><div class="rbox dont"><h4>No hagas esto</h4><ul class="nox">'+f.dont.map(function(x){return '<li>'+ico('i-x')+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul></div></div>'+
   '<div class="safety">'+ico('i-alert')+'<p>Tu seguridad va primero. Si hay riesgo para personas, llama al <button data-copy-num="911" aria-label="Copiar 911">911</button>.</p></div>'+
   '<div class="fact"><button class="btn urg" data-fr="'+i+'">Reportar este caso'+ico('i-arrow')+'</button><button class="btn line" data-fcap="'+f.cap+'">'+ico('i-play')+'Ver cápsula '+(f.cap+1)+'</button></div>'+
   '<div class="fnav"><button data-fstep="-1">← Anterior</button><span>'+(i+1)+' / '+FICHAS.length+'</span><button data-fstep="1">Siguiente →</button></div></div>';
}
function openFicha(i,keep){
  FI=(i+FICHAS.length)%FICHAS.length;var f=$('#ficha');
  if(!keep)fLast=document.activeElement;
  f.innerHTML=fichaHTML(FICHAS[FI],FI);f.hidden=false;$('#fichaBg').hidden=false;document.body.classList.add('lock');
  f.scrollTop=0;var c=$('#fClose');if(c)c.focus({preventScroll:true});
}
function closeFicha(){FI=-1;$('#ficha').hidden=true;$('#fichaBg').hidden=true;document.body.classList.remove('lock');if(fLast&&fLast.focus)fLast.focus({preventScroll:true})}
document.addEventListener('click',function(e){
  var o=e.target.closest('[data-fi]');if(o){openFicha(+o.getAttribute('data-fi'));return}
  if(FI<0)return;
  if(e.target.closest('#fClose')||e.target===$('#fichaBg')){closeFicha();return}
  var st=e.target.closest('[data-fstep]');if(st){openFicha(FI+ +st.getAttribute('data-fstep'),true);return}
  var r=e.target.closest('[data-fr]');if(r){var f=FICHAS[+r.getAttribute('data-fr')],ai=ANIS.map(function(a){return a.id}).indexOf(f.ani);closeFicha();openTool(-1,ai);return}
  var cp=e.target.closest('[data-fcap]');if(cp){closeFicha();openStory(+cp.getAttribute('data-fcap'))}
});
document.addEventListener('keydown',function(e){if(FI<0)return;if(e.key==='Escape')closeFicha();if(e.key==='ArrowRight')openFicha(FI+1,true);if(e.key==='ArrowLeft')openFicha(FI-1,true);
  if(e.key==='Tab'){var els=$$('#ficha button, #ficha a[href]').filter(function(x){return x.offsetParent!==null});if(!els.length)return;var a=els[0],z=els[els.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
/* ======================  CAJONES (guía de reporte y mapa)  ====================== */
var DR=null,drLast=null;
function openDr(id){var el=document.getElementById(id);if(!el)return;if(DR)closeDr();drLast=document.activeElement;DR=el;el.hidden=false;$('#fichaBg').hidden=false;document.body.classList.add('lock');el.scrollTop=0;var c=$('[data-drclose]',el);if(c)c.focus({preventScroll:true})}
function closeDr(){if(!DR)return;DR.hidden=true;DR=null;$('#fichaBg').hidden=true;document.body.classList.remove('lock');if(drLast&&drLast.focus)drLast.focus({preventScroll:true})}
document.addEventListener('click',function(e){if(DR&&(e.target===$('#fichaBg')||e.target.closest('[data-drclose]')))closeDr()});
document.addEventListener('keydown',function(e){if(DR&&e.key==='Escape')closeDr()});
function openTool(sit,ani){if(FI>=0)closeFicha();closeMenu();if(typeof sit==='number'){resetTool();T.sit=sit;T.ani=ani;T.step=sit<0?0:(ani<0?1:2)}renderTool(false);openDr('toolDr')}
var CASES=[
 {ph:'iguana2',sp:'Iguanas marinas de Galápagos',k:'Tráfico de fauna',d:'Mayo 2026',t:'Tres iguanas marinas aparecieron en Guayaquil en una semana: la fundación alertó sobre una posible red de tráfico.',s:'Vistazo',u:'https://www.vistazo.com/actualidad/nacional/2026-05-16-por-que-aparecieron-tres-iguanas-marinas-galapagos-guayaquil-esta-semana-HN10958942'},
 {ph:'cocodrilo',sp:'Cocodrilo de la costa',k:'Denuncia',d:'2026',t:'Un hombre cargaba un cocodrilo al hombro en un suburbio. La fundación pidió rescatarlo e investigar el caso.',s:'El Comercio',u:'https://www.elcomercio.com/actualidad/guayaquil/denuncian-presunta-captura-de-cocodrilo-en-guayaquil-tras-viralizacion-de-video/'},
 {ph:'ocelote',sp:'Meg, bebé ocelote',k:'Rescate',t:'En peligro por la quema de plantaciones y la mascotización.',s:'Vistazo',u:'https://www.vistazo.com/estilo-de-vida/sostenibilidad/meg-la-bebe-ocelote-en-peligro-por-la-quema-de-plantaciones-y-mascotizacion-CK6972334'},
 {ph:'tamandua',sp:'Oso hormiguero',k:'Atención médica',t:'Herido por perros dentro de un recinto militar de Guayaquil.',s:'Expreso',u:'https://www.expreso.ec/guayaquil/policia-halla-oso-hormiguero-herido-por-perros-en-recinto-militar-de-guayaquil-279129.html'},
 {ph:'mono',sp:'Mono aullador',k:'Rehabilitación',t:'Encontrado junto a una cría de ocelote, con desnutrición y lesiones.',s:'El Universo',u:'https://www.eluniverso.com/guayaquil/comunidad/fauna-ocelote-bebe-mono-aullador-proyecto-sacha-guayaquil-guayas-dos-mangas-nota/'},
 {ph:'manglar2',sp:'Centro rural en Chanduy',k:'Proyecto',t:'Anunciado como el centro de rehabilitación de fauna silvestre más grande de la costa. Estado de la obra por confirmar.',s:'Vistazo',u:'https://www.vistazo.com/estilo-de-vida/sostenibilidad/proyecto-sacha-inaugurara-el-centro-de-rehabilitacion-y-rescate-de-fauna-silvestre-mas-grande-de-la-costa-ecuatoriana-YI4028032'}
];
function renderCredits(){var seen={};$('#credits').innerHTML=Object.keys(PH).filter(function(k){var u=PH[k].url;if(seen[u])return false;seen[u]=1;return true}).map(function(k){var p=PH[k];return '<li>'+esc(p.alt)+': <a href="'+p.url+'" target="_blank" rel="noopener">'+esc(p.by)+'</a> · '+p.lic+'</li>'}).join('')}
/* Generado por tools/actualizar_redes.py a partir de redes.json. No editar a mano. */
var REDES={
 "cuentas": {
  "instagram": "https://www.instagram.com/proyectosacha/",
  "youtube": "https://www.youtube.com/@proyectosacha467",
  "tiktok": "https://www.tiktok.com/@proyectosacha"
 },
 "reels": [
  {
   "url": "https://www.instagram.com/reel/ChhfCvXj5zw/",
   "t": "Curamos a un ocelote herido en Bucay",
   "img": "assets/redes/ChhfCvXj5zw.webp",
   "vid": "assets/redes/ChhfCvXj5zw.mp4",
   "full": "assets/redes/completo/ChhfCvXj5zw.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/CY6aKp5qkU0/",
   "t": "Un cuchucho rescatado en la terminal terrestre",
   "img": "assets/redes/CY6aKp5qkU0.webp",
   "vid": "assets/redes/CY6aKp5qkU0.mp4",
   "full": "assets/redes/completo/CY6aKp5qkU0.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/DhVROurs6fj/",
   "t": "Volvimos a Mamey, en la parroquia Progreso",
   "img": "assets/redes/DhVROurs6fj.webp",
   "vid": "assets/redes/DhVROurs6fj.mp4",
   "full": "assets/redes/completo/DhVROurs6fj.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/Cj716YmDNKZ/",
   "t": "Un ave rapaz rescatada en Matilde Esther",
   "img": "assets/redes/Cj716YmDNKZ.webp",
   "vid": "assets/redes/Cj716YmDNKZ.mp4",
   "full": "assets/redes/completo/Cj716YmDNKZ.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/C68pvS0tc30/",
   "t": "Un mono afectado por los cambios de temperatura",
   "img": "assets/redes/C68pvS0tc30.webp",
   "vid": "assets/redes/C68pvS0tc30.mp4",
   "full": "assets/redes/completo/C68pvS0tc30.mp4"
  }
 ],
 "videos": {
  "Casos en video": [
   {
    "id": "xXsrLXpKaSQ",
    "t": "Liberación de Horus"
   },
   {
    "id": "wnXHlzNrhbE",
    "t": "Zarita, la zarigüeya"
   },
   {
    "id": "Z1FzceT_8Fc",
    "t": "Lupe, la tamandúa"
   },
   {
    "id": "13o128qfFmM",
    "t": "Caribay, el jaguarundi"
   }
  ],
  "Nuestro trabajo": [
   {
    "id": "RHmw0QAfGIM",
    "t": "Recuperación de un ave"
   },
   {
    "id": "9J19kIFCwcs",
    "t": "Recuperación de un ocelote"
   },
   {
    "id": "MJhpavXPr40",
    "t": "Rescate de fauna tras un incendio forestal"
   },
   {
    "id": "gfw_eOXMMHc",
    "t": "¿Qué es el Proyecto Sacha?"
   }
  ]
 }
};
/* ======================  CONTENIDO EDITABLE  ======================
   Cada sección editable declara aquí su contenido original con CT.def(). Si alguien la cambió desde el editor
   (s/_editor.js), se usa lo guardado. Todo lo guardado pasa por CT.limpia antes de mostrarse. */
var CT={base:{},now:{},pinta:{},med:{},mem:{},IA:!!(window.claude&&window.claude.use)};
/* última copia vista, para que la página abra directamente con tus cambios */
if(CT.IA)try{CT.mem=JSON.parse(localStorage.getItem('sacha-contenido'))||{}}catch(e){CT.mem={}}
var SECS=['animales','pacientes','videos','reels'];

/* referencias a archivos subidos: a:<id> (Claude), l:<clave> (este navegador) o una ruta dentro de assets/ */
function esRef(v){return typeof v==='string'&&v.indexOf('..')<0&&(/^a:[\w-]{8,80}$/.test(v)||/^l:[\w-]{4,40}$/.test(v)||/^assets\/[\w\/.-]+\.(webp|jpe?g|png|mp4|webm)$/i.test(v))}
function med(v){if(!esRef(v))return '';if(v.charAt(0)==='a'&&v.charAt(1)===':')return '/_blob/'+v.slice(2);if(v.charAt(1)===':')return CT.med[v.slice(2)]||'';return v}
function ytId(s){s=String(s||'').trim();var m=/^[\w-]{11}$/.exec(s)||/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(s);return m?m[1]||m[0]:''}
function igId(s){var m=/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]{5,40})/.exec(String(s||'').trim());return m?m[1]:''}

(function(){
  function tx(v,n){return typeof v==='string'?v.replace(/\s+/g,' ').trim().slice(0,n):''}
  function pos(v){return /^\d{1,3}% \d{1,3}%$/.test(v)?v:'50% 50%'}
  function arr(v,n){return Array.isArray(v)?v.slice(0,n):[]}
  function lin(v){return arr(v,8).map(function(x){return tx(x,220)}).filter(Boolean)}
  function ob(x){return x&&typeof x==='object'?x:{}}
  function cab(c,b){return {titulo:tx(c.titulo,90)||b.titulo,texto:typeof c.texto==='string'?tx(c.texto,400):b.texto}}
  function clave(v){return /^[\w-]{1,40}$/.test(v)?v:''}
  CT.limpia={
    animales:function(c,b){return Object.assign(cab(c,b),{lista:arr(c.lista,60).map(ob).map(function(x){return {f:clave(x.f),t:tx(x.t,40),sci:tx(x.sci,60),k:tx(x.k,160),d:tx(x.d,420),do:lin(x.do),dont:lin(x.dont),ani:clave(x.ani)||'nose',pos:pos(x.pos),foto:esRef(x.foto)?x.foto:'',cred:tx(x.cred,120)}}).filter(function(x){return x.t})})},
    pacientes:function(c){return {lista:arr(c.lista,40).map(ob).map(function(x){return {n:tx(x.n,40),sp:tx(x.sp,40),story:tx(x.story,260),pos:pos(x.pos),foto:esRef(x.foto)?x.foto:''}}).filter(function(x){return x.n})}},
    videos:function(c,b){var u={};return Object.assign(cab(c,b),{grupos:arr(c.grupos,4).map(ob).map(function(g,i){var n=tx(g.n,30)||'Lista '+(i+1);while(u[n])n+=' ';u[n]=1;return {n:n,l:arr(g.l,24).map(ob).map(function(x){return {id:ytId(x.id),t:tx(x.t,120)||'Video',foto:esRef(x.foto)?x.foto:''}}).filter(function(x){return x.id})}})})},
    reels:function(c,b){return Object.assign(cab(c,b),{lista:arr(c.lista,30).map(ob).map(function(x){var id=igId(x.url);return {id:id,url:id?'https://www.instagram.com/reel/'+id+'/':'',t:tx(x.t,90)||'Reel de Proyecto Sacha',foto:esRef(x.foto)?x.foto:'',vid:esRef(x.vid)?x.vid:''}}).filter(function(x){return x.id})})}
  };
})();
CT.def=function(k,base,pinta){CT.base[k]=CT.limpia[k](base,base);CT.pinta[k]=pinta;CT.now[k]=CT.mem[k]?CT.limpia[k](CT.mem[k],CT.base[k]):CT.base[k];return CT.now[k]};
/* c vacío: vuelve al contenido original */
CT.set=function(k,c){var n=c?CT.limpia[k](c,CT.base[k]):CT.base[k];if(JSON.stringify(n)===JSON.stringify(CT.now[k]))return;CT.now[k]=n;CT.pinta[k]();if(window.ScrollTrigger){clearTimeout(CT.rt);CT.rt=setTimeout(function(){ScrollTrigger.refresh()},250)}};
CT.texto=function(h,p,c){
  var t=$(h),x=$(p);if(t.getAttribute('data-ct')!==c.titulo){if(t.getAttribute('data-ct')!==null||t.textContent!==c.titulo){if(t._split){t._split.revert();if(t._split.kill)t._split.kill();t._split=null}t.textContent=c.titulo}t.setAttribute('data-ct',c.titulo)}
  if(x.textContent!==c.texto)x.textContent=c.texto;x.hidden=!c.texto};
/* portadas de YouTube que se piden en línea: si no hay una en alta, usa la normal; si está bloqueada, queda el fondo verde */
['load','error'].forEach(function(n){document.addEventListener(n,function(e){var i=e.target;if(!i||i.tagName!=='IMG'||!i.hasAttribute('data-yi'))return;if(n==='load'&&i.naturalWidth>120)return;if(/maxres/.test(i.src))i.src=i.src.replace('maxresdefault','hqdefault');else i.remove()},true)});

/* ======================  SACHA ZAIZOO III  ======================
   Los videos son el eje: portada en video, video institucional que se abre con el scroll, reels en carrusel
   continuo, videos del canal de YouTube. Alrededor: historia en línea de tiempo, proceso por etapas, galería,
   donar y apadrinar, y la guía para quien encuentra un animal.
   Animales, pacientes, videos y reels se cambian desde la propia página, con los botones «Editar» (s/_editor.js).
   Aquí quedan TL (línea de tiempo), CAUSES y DAMT (donación), PLANS (apadrinamiento) y el contenido original. */
/* Las redes y los reels salen de REDES (src/s/redes.json + tools/actualizar_redes.py) */
Object.keys(REDES.cuentas).forEach(function(k){NETS[k].url=REDES.cuentas[k]});
function openStory(){go('reels')}
var BANK=[['Banco','Banco Internacional'],['Cuenta corriente','1400625249'],['A nombre de','Fundación Proyecto Sacha'],['Comprobante a','donaciones.tc@proyectosacha.org']];
/* fotos livianas (webp): -s para miniaturas, -m para tarjetas, sin sufijo para verlas en grande */
function web(k,z){return 'assets/photos/web/'+k+(z?'-'+z:'')+'.webp'}
function nf(n){return Math.round(n).toLocaleString('es-EC')}

/* ---------- cortina de inicio ----------
   Solo el logo. Al cargar, cinco paneles verdes suben escalonados, en capas. */
var PRE={done:false,cbs:[]};
function onPreDone(f){if(PRE.done)f();else PRE.cbs.push(f)}
(function(){var el=$('#pre'),de=document.documentElement,t0=0,MIN=900,MAX=3800,loaded=document.readyState==='complete',out=false;
  if(!el){PRE.done=true;return}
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
function go(id){closeMenu();var el=document.getElementById(id);if(!el)return;var off=id==='video'?0:-hdrH()+1;
  if(id==='podcast'){var sobra=innerHeight-hdrH()-$('.podx').offsetHeight;if(sobra>0)off=parseFloat(getComputedStyle(el).paddingTop)-hdrH()-sobra/2}
  if(window.__lenis){window.__lenis.scrollTo(id==='inicio'?0:el,{offset:off,duration:1.4});return}
  window.scrollTo({top:id==='inicio'?0:Math.max(0,el.getBoundingClientRect().top+scrollY+off),behavior:reduced?'auto':'smooth'})}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()});
var SPY=['video','galeria','encuentras','reels','nosotros','proceso','podcast','ayuda','ubicacion'],lastA='__';
function onScroll(){
  var H=document.documentElement.scrollHeight-innerHeight,a=null,hero=$('#inicio'),top=hero?hero.offsetHeight-hdrH()-10:300;
  $('#zh').classList.toggle('is-top',scrollY<top);$('#zh').classList.toggle('is-s',scrollY>40);
  SPY.forEach(function(id){var el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=hdrH()+160)a=id});
  if(a==='encuentras')a='galeria';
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
iv.addEventListener('loadedmetadata',function(){if(/presentacion\.mp4/.test(iv.currentSrc||'')){iv.removeAttribute('poster');iv.preload='auto';if(iv.currentTime<.1)try{iv.currentTime=.5}catch(e){}}});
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

/* ---------- reels de Instagram: el del centro se reproduce sin sonido; al tocarlo se abre aquí mismo el reproductor de Instagram ---------- */
var RB={};REDES.reels.forEach(function(x){RB[igId(x.url)]=x});
CT.def('reels',{titulo:$('#reelsT').textContent,texto:$('#reelsP').textContent,lista:REDES.reels.map(function(x){return {url:x.url,t:x.t}})},renderReels);
var R={list:[],n:0,pos:0,drag:false,hover:false,inView:false,cur:-1,live:-1};
function rImg(x){return med(x.foto)||(RB[x.id]||{}).img||''}
function rVid(x){return med(x.vid)||(RB[x.id]||{}).vid||''}
function renderReels(){
  var c=CT.now.reels,v=[];CT.texto('#reelsT','#reelsP',c);R.list=c.lista;
  c.lista.forEach(function(x,i){v.push(i)});if(v.length){var una=v.slice();while(v.length<5)v=v.concat(una)}  /* con pocos reels, el carrusel los repite */
  R.n=v.length;R.live=-1;R.cur=-1;$('#krl').hidden=!v.length;
  $('#reelsT2').innerHTML=v.map(function(i){var x=c.lista[i],im=rImg(x),vi=rVid(x);return '<button type="button" class="reel" data-rk="'+i+'" aria-haspopup="dialog" aria-label="Ver reel: '+esc(x.t)+'">'+(im?'<img src="'+esc(im)+'" alt="" loading="lazy" width="540" height="960">':'')+(vi?'<video muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" aria-hidden="true" data-src="'+esc(vi)+'"></video>':'')+'<span class="reel-b"><b>'+esc(x.t)+'</b><em>'+ico('i-play')+'Ver reel</em></span></button>'}).join('');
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

/* ---------- visor de reels: el reproductor oficial de Instagram dentro de la página ----------
   Donde no se permite incrustar Instagram (la vista previa de Claude), se ve nuestra copia del video. */
var RV=-1,rvLast=null;
function rvPlay(x){
  var im=rImg(x);$('#rv').classList.remove('is-own');
  $('#rvV').innerHTML=(im?'<img src="'+esc(im)+'" alt="">':'')+'<iframe src="https://www.instagram.com/p/'+x.id+'/embed/" title="Reel de Instagram: '+esc(x.t)+'" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share" allowfullscreen scrolling="no"></iframe>';
  var f=$('#rvV iframe');f.addEventListener('load',function(){f.classList.add('is-on')})}
function rvOwn(){
  if(RV<0||!$('#rvV iframe'))return;var x=R.list[RV],b=RB[x.id]||{},v=med(x.vid)||b.full||b.vid,im=rImg(x);$('#rv').classList.add('is-own');
  $('#rvV').innerHTML=v?'<video controls autoplay playsinline loop src="'+esc(v)+'"'+(im?' poster="'+esc(im)+'"':'')+'></video>':(im?'<img src="'+esc(im)+'" alt="">':'')+'<p class="igv-msg">El reproductor de Instagram no se pudo abrir aquí.</p>'}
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
function ytCover(v){YP.v=v;YP.on=false;$('#ytpV').innerHTML='<button type="button" class="ytp-a" data-yt="'+v.id+'" aria-label="Reproducir: '+esc(v.t)+'">'+ytImg(v,true)+'<span class="ytp-ov"></span><span class="ytp-play" aria-hidden="true">'+ico('i-play')+'</span></button>';$('#ytpNow').textContent=v.t}
function ytMark(){$$('#ytpList .ytp-i').forEach(function(a){if(YP.v&&a.getAttribute('data-yt')===YP.v.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
function renderVideos(){
  var c=CT.now.videos,g=c.grupos.filter(function(x){return x.l.length}),ids=[];CT.texto('#podT','#podP',c);
  g.forEach(function(x){x.l.forEach(function(v){ids.push(v.id)})});$('#ytp').hidden=!g.length;YP.g=g;YP.tab=Math.min(YP.tab,Math.max(0,g.length-1));
  $('#ptabs').hidden=g.length<2;$('#ptabs').innerHTML=g.map(function(x,i){return '<button type="button" role="tab" aria-selected="'+(i===YP.tab)+'" data-pt="'+i+'">'+esc(x.n)+'</button>'}).join('')+'<i class="ptabs-i" aria-hidden="true"></i>';
  if(!YP.on||ids.indexOf(YP.v.id)<0)YP.on=false;
  if(g.length)renderYT(false);moveInd('#ptabs','.ptabs-i')}
function renderYT(anim){
  var L=YP.g[YP.tab].l,nuevo=!YP.on;if(nuevo)ytCover(L[0]);
  $('#ytpList').innerHTML=L.map(function(x){return '<li><button type="button" class="ytp-i" data-yt="'+x.id+'" aria-label="Reproducir: '+esc(x.t)+'"><span class="ytp-th">'+ytImg(x)+'<i>'+ico('i-play')+'</i></span><span class="ytp-t"><b>'+esc(x.t)+'</b></span></button></li>'}).join('');ytMark();
  if(anim&&window.gsap&&!reduced){if(nuevo){gsap.fromTo('#ytpV img',{scale:1.12,opacity:.4},{scale:1,opacity:1,duration:.9,ease:'power3.out'});gsap.fromTo('#ytpNow',{y:14,autoAlpha:0},{y:0,autoAlpha:1,duration:.5,ease:'power3.out'})}gsap.from('#ytpList li',{x:30,autoAlpha:0,duration:.5,stagger:.04,ease:'power3.out'})}
}
function ytPlay(v){
  ytCover(v);YP.on=true;ytMark();var box=$('#ytpV');
  if(!/^https?:$/.test(location.protocol)){ytMsg();return}
  box.insertAdjacentHTML('beforeend','<iframe src="https://www.youtube-nocookie.com/embed/'+v.id+'?autoplay=1&rel=0&playsinline=1&hl=es" title="'+esc(v.t)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>');
  var fr=$('iframe',box);fr.addEventListener('load',function(){fr.classList.add('is-on')});$('.ytp-a',box).setAttribute('tabindex','-1');fr.focus({preventScroll:true});
  var r=box.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight){var y=scrollY+r.top-Math.max(84,(innerHeight-r.height)/2);if(window.__lenis)__lenis.scrollTo(y,{duration:.8});else scrollTo({top:y,behavior:reduced?'auto':'smooth'})}
}
/* donde no se permite incrustar YouTube (archivo abierto sin servidor o vista previa), queda el enlace directo */
function ytMsg(){var box=$('#ytpV'),f=$('iframe',box);if(f)f.remove();YP.on=false;if(!$('.ytp-msg',box))box.insertAdjacentHTML('beforeend','<div class="ytp-msg" role="status"><p>El reproductor de YouTube no se pudo abrir aquí.</p><a class="zbtn zbtn-light" href="'+ytUrl(YP.v)+'" target="_blank" rel="noopener"><span class="zbtn-t">Ver en YouTube</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></a></div>')}
document.addEventListener('securitypolicyviolation',function(e){var u=e.blockedURI||'';if(!/frame|child|default/.test(e.effectiveDirective||e.violatedDirective||'frame'))return;if(/youtube/.test(u))ytMsg();if(/instagram/.test(u))rvOwn()});
document.addEventListener('click',function(e){
  var a=e.target.closest('[data-yt]');if(a){var id=a.getAttribute('data-yt');YP.g.some(function(g){return g.l.some(function(x){if(x.id===id){ytPlay(x);return true}})});return}
  var t=e.target.closest('[data-pt]');if(!t)return;YP.tab=+t.getAttribute('data-pt');$$('#ptabs [data-pt]').forEach(function(x){x.setAttribute('aria-selected',String(x===t))});moveInd('#ptabs','.ptabs-i');renderYT(true)});
function moveInd(wrap,ind){var b=$(wrap+' [aria-selected="true"]'),i=$(wrap+' '+ind);if(!b||!i)return;var st={x:b.offsetLeft,width:b.offsetWidth};if(window.gsap&&!reduced)gsap.to(i,Object.assign({duration:.5,ease:'power3.out'},st));else{i.style.transform='translateX('+st.x+'px)';i.style.width=st.width+'px'}}

/* ---------- conócelos: fotos que se deslizan; cada una abre la ficha de la especie ----------
   Solo especies identificadas en la foto. Los pasos «Haz esto / No hagas esto» salen de FICHAS (n/_tool.js) o de do/dont. */
var SP=[];
CT.def('animales',{titulo:$('#galT').textContent,texto:$('#galP').textContent,lista:[
 {id:'zarigueya',t:'Zarigüeya',sci:'Didelphis marsupialis',k:'No es una amenaza: casi siempre se va sola de noche.',d:'Come insectos, frutas y carroña. Ayuda a controlar plagas y a dispersar semillas.'},
 {id:'iguana',t:'Iguana',sci:'Iguana iguana',k:'Verla tomando sol en un techo o un parque es normal.',d:'La iguana verde come plantas. Si está sana, no necesita que la muevan.'},
 {id:'lechuza',t:'Lechuza',sci:'Tyto furcata',k:'Vive cerca de ti y te ayuda: caza roedores.',d:'Sale de noche y suele anidar en techos y construcciones.'},
 {id:'serpiente',t:'Boa',sci:'Boa imperator',k:'No es venenosa, pero a simple vista no puedes saberlo. Aléjate.',d:'Atrapa a sus presas apretándolas, sobre todo roedores y aves.'},
 {id:'perezoso',t:'Perezoso',sci:'Bradypus variegatus',k:'En el suelo corre peligro. Mantén lejos a perros y personas.',d:'Pasa casi toda su vida en los árboles. Los cables, las vías y los perros son sus mayores riesgos.'},
 {id:'aves',t:'Loro',sci:'Pionus menstruus',k:'Muchos loros son víctimas del tráfico. No los compres.',d:'Su lugar es en libertad, con su bandada. Comprar uno alimenta el negocio.'},
 {id:'mono',t:'Mono aullador',sci:'Alouatta palliata',k:'Si está en el suelo o en la ciudad, algo le pasó. Avísanos.',d:'Se oye mucho antes de verse. Hemos atendido a varios con desnutrición y lesiones.'},
 {id:'ocelote',t:'Ocelote',sci:'Leopardus pardalis',k:'Aléjate despacio, sin correr, y avísanos.',d:'Es un felino nocturno, la especie de Sacha. La mascotización y los perros sueltos lo ponen en riesgo.'},
 {id:'tamandua',t:'Oso hormiguero',sci:'Tamandua mexicana',k:'Si se para en dos patas, se está defendiendo. Dale espacio.',d:'Come hormigas y termitas, y trepa con ayuda de su cola. Los perros de la ciudad suelen herirlo.',ani:'grande',
  do:['Mantén lejos a los perros: son su mayor peligro en la ciudad.','Avisa al equipo con una foto y la ubicación exacta.'],dont:['No intentes cargarlo: tiene garras fuertes.','No le des comida.']},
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
  $('#whoL').innerHTML=SP.map(function(g,i){return '<button type="button" class="who-b" data-sp="'+i+'">'+(spPic(g,'s','')||'<i>'+ico('i-paw')+'</i>')+esc(g.t)+'</button>'}).join('')+'<button type="button" class="who-b who-n" data-sp-no><i>'+ico('i-info')+'</i>No sé qué es</button>';
  if(FX>=0){if(SP.length)openFx(Math.min(FX,SP.length-1));else closeFx()}
}
var FX=-1,fxLast=null;
function lst(a,ic){return '<ul class="'+ic[1]+'">'+a.map(function(x){return '<li>'+ico(ic[0])+'<span>'+esc(x)+'</span></li>'}).join('')+'</ul>'}
function openFx(i,dir){var was=FX<0;FX=(i+SP.length)%SP.length;var g=SP[FX],im=$('#fxImg'),u=spImg(g);
  if(was)fxLast=document.activeElement;
  im.hidden=!u;if(u)im.src=u;im.alt=g.t+(g.sci?' ('+g.sci+')':'');im.style.objectPosition=g.pos;$('#fxCred').textContent=g.cred;$('#fxCred').hidden=!g.cred;
  $('#fxS').innerHTML='<h2 id="fxT">'+esc(g.t)+'</h2>'+(g.sci?'<p class="fx-sci">'+esc(g.sci)+'</p>':'')+(g.k?'<p class="fx-k">'+esc(g.k)+'</p>':'')+(g.d?'<p class="fx-d">'+esc(g.d)+'</p>':'')+(g.do.length+g.dont.length?'<div class="fx-c">'+(g.do.length?'<div><h3>Haz esto</h3>'+lst(g.do,['i-check','yes'])+'</div>':'')+(g.dont.length?'<div><h3>No hagas esto</h3>'+lst(g.dont,['i-x','no'])+'</div>':'')+'</div>':'')+'<p class="fx-911">Si hay riesgo para personas, llama al <a href="tel:911">911</a>.</p>';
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
  if(e.target.closest('#fxRep')){var a=aniIdx(SP[FX].ani);closeFx();openTool(-1,a);return}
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
  $('#donSum').innerHTML=a?'Con <b>$'+a+(D.fq==='m'?' al mes':'')+'</b> nos ayudas a <b>'+esc(c.v)+'</b>. Equivale a unos '+nf(min)+' minutos de cuidado para todo el centro.':'Cualquier monto ayuda. Elige uno y te mostramos cuánto cuidado sostiene.';
  $('#donGoT').textContent=a?'Donar $'+a+(D.fq==='m'?' al mes':'')+' por transferencia':'Ver cómo donar';
}
document.addEventListener('click',function(e){
  var c=e.target.closest('[data-cause]');if(c){D.c=+c.getAttribute('data-cause');renderDon();return}
  var f=e.target.closest('[data-fq]');if(f&&f.closest('#donFreq')){D.fq=f.getAttribute('data-fq');D.a=0;D.other='';$('#donOther').value='';renderDon();return}
  var a=e.target.closest('[data-amt]');if(a){D.a=+a.getAttribute('data-amt');D.other='';$('#donOther').value='';renderDon();return}
  var cp=e.target.closest('[data-copyv]');if(cp)copy(cp.getAttribute('data-copyv'),cp.getAttribute('data-copyv')+' copiado');
});
$('#donOther').addEventListener('input',function(){this.value=this.value.replace(/[^0-9]/g,'').slice(0,5);D.other=this.value;renderDon()});
$('#donGo').addEventListener('click',function(){var b=$('#donBank');b.innerHTML='<p class="bank-h">Recibimos donaciones por transferencia bancaria.</p><dl>'+BANK.map(function(r){return '<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'<button class="cpy" data-copyv="'+esc(r[1])+'" aria-label="Copiar '+esc(r[0])+'">'+ico('i-copy')+'</button></dd></div>'}).join('')+'</dl><button class="bank-all" type="button" id="bankAll">'+ico('i-copy')+'Copiar todos los datos</button><p class="bank-n">Al enviar el comprobante, cuéntanos tu nombre y a qué destinaste tu donación.</p>';if(b.hidden){b.hidden=false;if(window.gsap&&!reduced)gsap.from(b,{height:0,autoAlpha:0,duration:.6,ease:'power3.out',clearProps:'height',onComplete:function(){if(window.ScrollTrigger)ScrollTrigger.refresh()}})}});
function setTab(t){$$('#atabs [data-at]').forEach(function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-at')===t))});var don=t==='don',show=don?$('#paneDon'):$('#panePad'),hide=don?$('#panePad'):$('#paneDon');moveInd('#atabs','i');if(!show.hidden)return;
  var done=function(){if(!don&&patLoop)patLoop.refill()};
  if(window.gsap&&!reduced){gsap.to(hide,{autoAlpha:0,y:-20,duration:.3,ease:'power2.in',onComplete:function(){hide.hidden=true;gsap.set(hide,{clearProps:'all'});show.hidden=false;done();gsap.fromTo(show,{autoAlpha:0,y:30},{autoAlpha:1,y:0,duration:.6,ease:'power3.out'})}})}
  else{hide.hidden=true;show.hidden=false;done()}}
$('#atabs').addEventListener('click',function(e){var b=e.target.closest('[data-at]');if(b)setTab(b.getAttribute('data-at'))});
document.addEventListener('click',function(e){if(e.target.closest('#bankAll'))copy(BANK.map(function(r){return r[0]+': '+r[1]}).join('\n'),'Datos copiados')});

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
var AP={i:0,plan:1,other:'',name:'',mail:'',tried:false,ok:false};
function apAmt(){var o=parseInt(AP.other,10);return o>0?o:PLANS[AP.plan].a}
function paPic(p,at){var u=med(p.foto);return u?'<img src="'+esc(u)+'" alt="" '+at+' style="object-position:'+p.pos+'">':''}
var patLoop=null;
function renderPats(){
  PATS=CT.now.pacientes.lista;
  var h=PATS.map(function(p,i){return '<article class="loop-i pt"><button class="pt-f" data-ap="'+i+'" tabindex="-1" aria-hidden="true">'+paPic(p,'draggable="false" loading="lazy"')+'</button><div class="pt-b"><small>'+esc(p.sp)+'</small><h3>'+esc(p.n)+'</h3><p>'+esc(p.story)+'</p><button class="zbtn zbtn-ghost pt-go" data-ap="'+i+'"><span class="zbtn-t">Apadrinar a '+esc(p.n)+'</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></button></div></article>'}).join('');
  $('#patLoop').hidden=!PATS.length;if(patLoop)patLoop.set(h);else{$('#pat').innerHTML=h;patLoop=Loop($('#patLoop'),{speed:30})}
}
renderPats();
function renderAp(){
  var p=PATS[AP.i],a=apAmt(),el=$('#ap');$('#apDrT').textContent='Apadrina a '+p.n;
  if(AP.ok){el.innerHTML='<div class="ap-ok"><span class="ap-ok-i">'+ico('i-check')+'</span><h3>Gracias, '+esc(AP.name.split(' ')[0])+'.</h3><p>Tu aporte de $'+a+' ayudará a cuidar a <b>'+esc(p.n)+'</b>. Te escribiremos a '+esc(AP.mail)+' con los datos para completar tu donación.</p><p class="ap-note">Vista de prueba: todavía no se cobra ni se envía ningún correo.</p><button class="zbtn" data-drclose><span class="zbtn-t">Volver al sitio</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></button></div>';return}
  el.innerHTML='<div class="ap-h">'+paPic(p,'')+'<div><small>'+esc(p.sp)+'</small><b>'+esc(p.n)+'</b><p>'+esc(p.story)+'</p></div></div>'+
   '<p class="ap-k">¿Con cuánto quieres ayudar?</p><div class="ap-plans" role="radiogroup" aria-label="Monto del apadrinamiento">'+PLANS.map(function(x,i){return '<button role="radio" aria-checked="'+(!AP.other&&i===AP.plan)+'" data-plan="'+i+'"><b>$'+x.a+'</b><span>'+esc(x.t)+'</span><em>'+esc(x.d)+'</em></button>'}).join('')+'</div>'+
   '<label class="other ap-other"><span>Otro monto</span><input id="apOther" inputmode="numeric" placeholder="$" autocomplete="off" value="'+esc(AP.other)+'"></label>'+
   '<form id="apForm" novalidate><div class="fields">'+fld('apName','Tu nombre *','<input id="apName" autocomplete="name" value="'+esc(AP.name)+'">',AP.tried&&!AP.name.trim(),'Escribe tu nombre')+fld('apMail','Tu correo *','<input id="apMail" type="email" autocomplete="email" value="'+esc(AP.mail)+'">',AP.tried&&!validMail(AP.mail),'Escribe un correo válido, por ejemplo nombre@correo.com')+'</div>'+
   '<button class="zbtn ap-go" type="submit"><span class="zbtn-t">Apadrinar a '+esc(p.n)+' con $'+a+'</span><span class="zbtn-c">'+ico('i-arrow-ur')+ico('i-arrow-ur')+'</span></button><p class="ap-note">El apadrinamiento es simbólico: '+esc(p.n)+' sigue en el centro y no se puede visitar. Tu aporte ayuda a cubrir su cuidado.</p></form>';
}
function openAp(i){AP.i=i;AP.ok=false;AP.tried=false;renderAp();openDr('apDr')}
document.addEventListener('input',function(e){if(e.target.id!=='apOther')return;var v=e.target.value.replace(/[^0-9]/g,'').slice(0,5);e.target.value=v;AP.other=v;$$('#ap [data-plan]').forEach(function(b){b.setAttribute('aria-checked',String(!v&&+b.getAttribute('data-plan')===AP.plan))});var t=$('#ap .ap-go .zbtn-t');if(t)t.textContent='Apadrinar a '+PATS[AP.i].n+' con $'+apAmt()});
document.addEventListener('click',function(e){var b=e.target.closest('[data-ap]');if(b){openAp(+b.getAttribute('data-ap'));return}var pl=e.target.closest('[data-plan]');if(pl){AP.name=($('#apName')||{}).value||AP.name;AP.mail=($('#apMail')||{}).value||AP.mail;AP.plan=+pl.getAttribute('data-plan');AP.other='';renderAp();var n=$('[data-plan="'+AP.plan+'"]');if(n)n.focus()}});
document.addEventListener('submit',function(e){if(e.target.id!=='apForm')return;e.preventDefault();AP.name=$('#apName').value;AP.mail=$('#apMail').value;AP.other=($('#apOther')||{}).value||AP.other;AP.tried=true;if(!AP.name.trim()||!validMail(AP.mail)){renderAp();var bad=!AP.name.trim()?$('#apName'):$('#apMail');if(bad)bad.focus();return}AP.ok=true;renderAp()});

/* ---------- redes ---------- */
var SOC={instagram:'i-ig',tiktok:'i-tt',youtube:'i-yt',facebook:'i-fb'};
$('#zSoc').innerHTML=Object.keys(NETS).map(function(k){var n=NETS[k];return '<a href="'+(n.url||'#contacto')+'" data-follow="'+k+'" target="'+(n.url?'_blank':'_self')+'" rel="noopener" aria-label="'+n.name+'">'+ico(SOC[k])+'</a>'}).join('');

renderReels();renderVideos();renderDon();onScroll();
document.addEventListener('click',function(e){var b=e.target.closest('[data-loc]');if(!b)return;var k=b.getAttribute('data-loc');$$('#locMap [data-loc]').forEach(function(x){x.setAttribute('aria-selected',String(x.getAttribute('data-loc')===k))});if(b.classList.contains('loc-see')&&innerWidth<900)$('#locMap').scrollIntoView({behavior:'smooth',block:'center'});$$('#locMap .loc-layer').forEach(function(l){l.classList.toggle('is-on',l.getAttribute('data-layer')===k)})});
(function(){var m=$('#locMap');if(!m)return;if(!('IntersectionObserver' in window)){m.classList.add('in');return}var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){m.classList.add('in');o.disconnect()}},{threshold:.35});o.observe(m)})();
window.__sacha={R:R,gal:row1,pat:patLoop,CT:CT};
addEventListener('load',function(){layoutReels();moveInd('#ptabs','.ptabs-i');moveInd('#atabs','i')});
var rz2=0;addEventListener('resize',function(){clearTimeout(rz2);rz2=setTimeout(function(){moveInd('#ptabs','.ptabs-i');moveInd('#atabs','i')},150)});

/* ---------- barra de acción en celulares: aparece al pasar la portada (allí ya están los mismos botones) ---------- */
(function(){var b=$('#mbar'),on=null;function up(){var v=scrollY>innerHeight*.75;if(v!==on){on=v;b.classList.toggle('is-in',v)}}addEventListener('scroll',up,{passive:true});up()})();

/* ======================  ANIMACIONES (GSAP + ScrollTrigger + SplitText + Lenis)  ======================
   Cada sección aparece mientras se hace scroll y termina de entrar en el primer tramo de la pantalla: el texto
   nunca queda a medio aparecer donde ya se está leyendo.
   Secciones fijas: el video institucional (la ventana se abre entre dos palabras y al terminar se reproduce) y
   «Cómo trabajamos» (las etapas se apilan). La historia avanza año por año. Las animaciones siempre están activas.
   Si el marco de la vista previa no tiene scroll propio, las secciones fijas se muestran completas. */
var M={scrolls:false};
function onView(el,fn,o){if(!el)return;var list=el.length!==undefined?el:[el];if(!canIO){list.forEach(fn);return}o=o||{};var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);fn(e.target)}})},{rootMargin:o.margin||'0px 0px -12% 0px',threshold:o.th||0});list.forEach(function(x){io.observe(x)})}
function countTo(el,dur){var to=+el.getAttribute('data-count'),pre=el.getAttribute('data-pre')||'',o={v:0};if(!window.gsap||reduced){el.textContent=pre+nf(to);return}gsap.to(o,{v:to,duration:dur||1.8,ease:'power2.out',onUpdate:function(){el.textContent=pre+nf(o.v)}})}

function initMotion(){
  if(!window.gsap||reduced){var pe=$('#pre');if(pe){pe.hidden=true;document.documentElement.classList.remove('pre-on')}document.documentElement.classList.add('zstatic');setTl(TL.length-1);autoVid(iv,.3);return}
  gsap.registerPlugin(ScrollTrigger,window.SplitText);
  M.scrolls=document.documentElement.scrollHeight-innerHeight>400;
  var de=document.documentElement;de.classList.add('zmo');de.classList.toggle('noscroll',!M.scrolls);
  var wide=innerWidth>=900,fine=matchMedia('(pointer:fine)').matches;
  /* scrub: animación ligada al scroll; si no hay scroll propio, se reproduce al aparecer */
  function scrubIn(el,from,to,cfg){if(!el)return;if(M.scrolls)return gsap.fromTo(el,from,Object.assign({},to,{ease:'none',scrollTrigger:Object.assign({trigger:el,start:'top 100%',end:'top 80%',scrub:.4},cfg||{})}));gsap.set(el,from);onView(el,function(){gsap.to(el,Object.assign({},to,{duration:1.2,ease:'power3.out'}))})}

  /* desplazamiento suave */
  if(M.scrolls&&window.Lenis&&fine){
    var lenis=new Lenis({lerp:.1,smoothWheel:true});window.__lenis=lenis;
    lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
    $$('.ficha,.story,.fx,.igv,.zmenu').forEach(function(x){x.setAttribute('data-lenis-prevent','')});
    new MutationObserver(function(){if(document.body.classList.contains('lock'))lenis.stop();else lenis.start()}).observe(document.body,{attributes:true,attributeFilter:['class']});
  }

  if($('#pre')){if(window.__lenis)__lenis.stop();onPreDone(function(){if(window.__lenis)__lenis.start()})}

  /* ---- portada: la imagen queda fija; el texto entra ---- */
  var lines=$$('#hxT > span');lines.forEach(function(l){l.innerHTML='<span class="hx-li">'+l.innerHTML+'</span>'});
  var tl=gsap.timeline({paused:true,defaults:{ease:'power4.out'}});onPreDone(function(){tl.play()});
  tl.from('#zh .zh-in > *',{y:-30,autoAlpha:0,duration:.9,stagger:.08},.1)
    .from('#hxEye',{y:24,autoAlpha:0,duration:.8},.35)
    .from('#hxT .hx-li',{yPercent:110,duration:1.2,stagger:.14},.45)
    .from('#hxP',{y:30,autoAlpha:0,duration:1},.9)
    .from('#hxAct > *',{y:30,autoAlpha:0,duration:.9,stagger:.1},1.05)
    .from('#hxSos',{y:24,autoAlpha:0,duration:.9},1.25);
  if(M.scrolls){gsap.to('.hx-copy',{y:-100,autoAlpha:0,ease:'none',scrollTrigger:{trigger:'#inicio',start:'top top',end:'70% top',scrub:true}});}

  /* ---- video institucional: la ventana se abre entre dos palabras; al terminar, se reproduce ---- */
  if(M.scrolls&&wide){
    de.classList.add('imm-on');
    var small=wide?'inset(23% 30% 15% 30% round 24px)':'inset(38% 8% 30% 8% round 18px)';
    var playing=false,wi=null;
    var it=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#video',start:'top top',end:'+=95%',pin:'#immPin',scrub:.6,anticipatePin:1,
      onUpdate:function(s){if(wi&&s.progress>.01&&wi.progress()<1)wi.progress(1);if(s.progress>.97&&!playing){playing=true;ivPlay()}else if(s.progress<.9&&playing){playing=false;ivStop()}}}});
    it.fromTo('#immFrame',{clipPath:small},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:2,ease:'power1.in'},0)
      .fromTo('#immVid',{scale:1.2},{scale:1,duration:2},0)
      .fromTo('#immWL',{x:0},{x:-90,duration:.6,ease:'power1.in'},0).fromTo('#immWL',{autoAlpha:1},{autoAlpha:0,duration:.42,immediateRender:false},.06)
      .fromTo('#immWR',{x:0},{x:90,duration:.6,ease:'power1.in'},0).fromTo('#immWR',{autoAlpha:1},{autoAlpha:0,duration:.42,immediateRender:false},.06)
      .fromTo('#immCtl',{autoAlpha:0,y:20},{autoAlpha:1,y:0,duration:.4},1.8)
      .to({},{duration:.3});
    wi=gsap.from('.imm-w',{y:60,autoAlpha:0,duration:1.1,stagger:.14,ease:'power3.out',scrollTrigger:{trigger:'#video',start:'top 85%',once:true}});
    gsap.from('#immFrame',{y:60,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'#video',start:'top 80%',once:true}});
  }else{
    de.classList.add('imm-static');autoVid(iv,.4);if(M.scrolls)gsap.fromTo('#immFrame',{scale:.86},{scale:1,ease:'none',scrollTrigger:{trigger:'#immFrame',start:'top 100%',end:'top 65%',scrub:.4}});gsap.from('.imm-w',{y:30,autoAlpha:0,duration:1,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'#video',start:'top 80%',once:true}});
    onView($('#immFrame'),function(){gsap.fromTo('#immFrame',{clipPath:'inset(8% 8% 8% 8% round 24px)'},{clipPath:'inset(0% 0% 0% 0% round 24px)',duration:1.4,ease:'power4.inOut'})});
  }

  /* ---- títulos: las líneas suben y aparecen (sin máscara, así no se cortan letras como g, p o y) ---- */
  function splitHeads(){$$('.zt').forEach(function(el){if(el.closest('#immHead'))return;
    SplitText.create(el,{type:'lines',linesClass:'zline',autoSplit:true,onSplit:function(self){el._split=self;return gsap.from(self.lines,{y:32,autoAlpha:0,duration:.8,ease:'power3.out',stagger:.08,scrollTrigger:{trigger:el,start:'top 94%',once:true}})}})})}
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){splitHeads();ScrollTrigger.refresh()});else splitHeads();
  gsap.set('.lbl',{autoAlpha:0,y:16});onView($$('.lbl'),function(el){gsap.to(el,{autoAlpha:1,y:0,duration:.8,ease:'back.out(1.6)'})});
  gsap.set('.sh-p,.hist-lead',{autoAlpha:0,y:30});onView($$('.sh-p,.hist-lead'),function(el){gsap.to(el,{autoAlpha:1,y:0,duration:.8,ease:'power3.out',delay:.1})});

  /* ---- historia ---- */
  var tis=$$('.tl-i');
  scrubIn($('.hist-l'),{x:-50,autoAlpha:0},{x:0,autoAlpha:1});
  if(M.scrolls){
    gsap.fromTo('#tlFill',{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:'#tl',start:'top 60%',end:'bottom 60%',scrub:true}});
    tis.forEach(function(li,i){ScrollTrigger.create({trigger:li,start:'top 62%',onEnter:function(){setTl(i)},onLeaveBack:function(){setTl(Math.max(0,i-1))}});
      gsap.fromTo(li,{x:36,autoAlpha:0},{x:0,autoAlpha:1,ease:'none',scrollTrigger:{trigger:li,start:'top 100%',end:'top 84%',scrub:.4}})});
    setTl(0);
  }else{setTl(TL.length-1);gsap.set('#tlFill',{scaleY:1})}
  gsap.set('#histCard img',{yPercent:25,autoAlpha:0});
  onView($('#histCard'),function(){gsap.to('#histCard img',{yPercent:0,autoAlpha:1,duration:1.2,ease:'back.out(1.4)',delay:.2})});
  scrubIn($('#kpis'),{y:50,autoAlpha:0},{y:0,autoAlpha:1});
  onView($('#kpis'),function(){$$('#kpis [data-count]').forEach(function(b){countTo(b,1.8)})});

  /* ---- cómo trabajamos: la sección entra como telón y las etapas se apilan ---- */
  var pcs=$$('.pcard');
  if(M.scrolls&&wide){
    de.classList.add('proc-on');
    gsap.set(pcs.slice(1),{yPercent:101});
    var pt=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#proceso',start:'top top',end:'+='+(pcs.length*42)+'%',pin:'#procPin',scrub:.6,anticipatePin:1,
      onUpdate:function(s){setProc(Math.min(pcs.length-1,Math.floor(s.progress*pcs.length*0.999)));procFill(s.progress)}}});
    window.__procST=pt.scrollTrigger;
    pcs.forEach(function(c,i){if(!i)return;pt.to(c,{yPercent:0,duration:1,ease:'power2.inOut'},i-1).to(pcs[i-1],{scale:.9,autoAlpha:.4,duration:1},i-1).fromTo($('img',c),{scale:1.25},{scale:1,duration:1},i-1)});
    pt.to({},{duration:.5});
    gsap.from('.proc-l > *:not(.lbl)',{x:-60,autoAlpha:0,duration:1,stagger:.1,ease:'power3.out',scrollTrigger:{trigger:'#proceso',start:'top 60%',once:true}});
    gsap.from('#procCards',{x:120,autoAlpha:0,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'#proceso',start:'top 60%',once:true}});
  }else{gsap.set(pcs,{autoAlpha:0,x:40});onView($('#procCards'),function(){gsap.to(pcs,{autoAlpha:1,x:0,duration:.8,stagger:.08,ease:'power3.out'})})}

  /* ---- reels: el bloque oscuro se abre y el carrusel entra girando ---- */
  /* el bloque oscuro entra con un velo que sube (sin recortar la sección completa, que es costoso) */

  scrubIn($('#reelsT2'),{rotationY:-18,x:160,autoAlpha:0,transformPerspective:1600},{rotationY:0,x:0,autoAlpha:1},{trigger:'#krl',start:'top 100%',end:'top 72%'});

  /* ---- videos: el panel crece y el reproductor se descubre ---- */
  scrubIn($('.podx'),{scale:.93,y:60,autoAlpha:.4,borderRadius:56},{scale:1,y:0,autoAlpha:1,borderRadius:28},{start:'top 100%',end:'top 72%'});
  gsap.set('#ytpV',{clipPath:'inset(0% 0% 100% 0% round 18px)'});gsap.set('.ytp-list li',{x:50,autoAlpha:0});
  onView($('#ytp'),function(){gsap.to('#ytpV',{clipPath:'inset(0% 0% 0% 0% round 18px)',duration:1.3,ease:'power4.inOut',clearProps:'clipPath'});gsap.to('.ytp-list li',{x:0,autoAlpha:1,duration:.8,stagger:.07,ease:'power3.out',delay:.3})});
  onView($('#ptabs'),function(){moveInd('#ptabs','.ptabs-i')});

  /* ---- conócelos: las filas entran por los lados; la lista aparece en orden ---- */
  scrubIn($('#row1'),{x:-120,autoAlpha:0},{x:0,autoAlpha:1},{trigger:'#rows',start:'top 100%',end:'top 78%'});
  scrubIn($('#row2'),{x:120,autoAlpha:0},{x:0,autoAlpha:1},{trigger:'#rows',start:'top 92%',end:'top 68%'});
  gsap.set('.who-b',{y:16,autoAlpha:0});onView($('#whoL'),function(){gsap.to('.who-b',{y:0,autoAlpha:1,duration:.5,stagger:.03,ease:'power3.out',clearProps:'transform'})});

  /* ---- dona y apadrina ---- */
  scrubIn($('#donCard'),{x:-50,autoAlpha:0,rotation:-1},{x:0,autoAlpha:1,rotation:0});
  scrubIn($('.don-form'),{x:50,autoAlpha:0},{x:0,autoAlpha:1});
  gsap.set('#donCard img',{yPercent:30,autoAlpha:0});gsap.set('#donCard .mcard-txt > *',{y:30,autoAlpha:0});
  onView($('#donCard'),function(){gsap.to('#donCard .mcard-txt > *',{y:0,autoAlpha:1,duration:.9,stagger:.08,ease:'power3.out',delay:.2});gsap.to('#donCard img',{yPercent:0,autoAlpha:1,duration:1.2,ease:'back.out(1.3)',delay:.5})});
  gsap.set('.cause',{y:30,autoAlpha:0});onView($('#causes'),function(){gsap.to('.cause',{y:0,autoAlpha:1,duration:.7,stagger:.07,ease:'power3.out'})});
  onView($('#atabs'),function(){moveInd('#atabs','i')});

  /* ---- si encuentras un animal ---- */
  var es=$$('#encSteps li');
  gsap.set(es,{y:24,autoAlpha:0});onView($('#encSteps'),function(){gsap.to(es,{y:0,autoAlpha:1,duration:.7,stagger:.09,ease:'power3.out'})});
  scrubIn($('#encR'),{x:60,autoAlpha:0,rotation:2},{x:0,autoAlpha:1,rotation:0});
  gsap.set('#encR img',{yPercent:20,autoAlpha:0});onView($('#encR'),function(){gsap.to('#encR img',{yPercent:0,autoAlpha:1,duration:1.2,ease:'back.out(1.3)',delay:.3})});

  /* ---- pie ---- */
  scrubIn($('.zfoot-in'),{y:60,autoAlpha:0},{y:0,autoAlpha:1},{trigger:'.zfoot',start:'top 100%',end:'top 70%'});
  if(M.scrolls)gsap.fromTo('.zfoot-ph img',{yPercent:-10},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.zfoot',start:'top 100%',end:'bottom 100%',scrub:true}});

  /* ---- salidas: los encabezados se despiden al salir por arriba (se crean al final para medir bien) ---- */
  addEventListener('load',function(){ScrollTrigger.refresh()});
  /* si una sección cambia de alto (pestañas, datos bancarios), se vuelven a medir los puntos de entrada */
  if(window.ResizeObserver){var rh=0,lastH=0;new ResizeObserver(function(){var h=$('#ayuda').offsetHeight;if(Math.abs(h-lastH)<2)return;lastH=h;clearTimeout(rh);rh=setTimeout(function(){ScrollTrigger.refresh()},220)}).observe($('#ayuda'))}
 var rt=0;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){ScrollTrigger.refresh()},200)});
}
initMotion();
/* ======================  EDITOR  ======================
   Botones «Editar» en Animales, Pacientes, Videos y Reels. Solo los ve quien puede editar:
   · en Claude, el dueño y los editores (se guarda en la base de datos de la página: db «sitio/<sección>» y assets);
   · en el computador, al abrir el archivo o en localhost (se guarda en ese navegador);
   · en la web publicada, al añadir #editar a la dirección (se guarda en ese navegador y se descarga un .zip con
     contenido.json y las fotos, que se copia en la carpeta del sitio). */
var ED={ok:false,listo:false,d:{},sav:{},file:{},sec:'animales',it:null,dirty:false,fase:'',falta:false,ocultos:false};
(function(){
  var NOM={animales:'Animales',pacientes:'Pacientes',videos:'Videos',reels:'Reels'},IR={animales:'galeria',pacientes:'ayuda',videos:'podcast',reels:'reels'},ed=null;
  function cp(x){return JSON.parse(JSON.stringify(x))}
  function js(x){return JSON.stringify(x)}
  function fondo(k){return ED.file[k]?CT.limpia[k](ED.file[k],CT.base[k]):CT.base[k]}
  function aplica(){SECS.forEach(function(k){CT.set(k,ED.sav[k]||ED.file[k]||null)})}
  function mem(n,v){try{var s=n==='sacha-contenido'?localStorage:sessionStorage;if(v===undefined)return JSON.parse(s.getItem(n));if(v===null)s.removeItem(n);else s.setItem(n,js(v))}catch(e){return null}}

  /* ---------- dónde se guarda ---------- */
  function kv(modo,fn){return new Promise(function(ok,no){var q=indexedDB.open('sacha-web',1);q.onupgradeneeded=function(){q.result.createObjectStore('kv')};q.onerror=function(){no(q.error)};q.onsuccess=function(){var db=q.result,t=db.transaction('kv',modo),r=fn(t.objectStore('kv'));t.oncomplete=function(){db.close();ok(r&&r.result)};t.onerror=t.onabort=function(){db.close();no(t.error)}}})}
  async function leeLocal(){var ks=await kv('readonly',function(s){return s.getAllKeys()}),out={};
    for(var i=0;i<ks.length;i++){var k=String(ks[i]),v=await kv('readonly',function(s){return s.get(k)});if(k.slice(0,2)==='m:')CT.med[k.slice(2)]=URL.createObjectURL(v);else if(SECS.indexOf(k.slice(2))>=0)out[k.slice(2)]=v}return out}
  function escribe(k,c){
    if(CT.IA){var r=ED.db.doc('sitio/'+k);return c?r.set({c:c}):r.delete()}
    return kv('readwrite',function(s){return c?s.put(c,'c:'+k):s.delete('c:'+k)})}
  async function sube(blob){
    if(CT.IA){if(!ED.as)throw new Error('En esta vista no se pueden subir archivos.');var r=await ED.as.upload(blob,{type:blob.type});return 'a:'+r.id}
    var k=Date.now().toString(36)+Math.random().toString(36).slice(2,8);await kv('readwrite',function(s){return s.put(blob,'m:'+k)});CT.med[k]=URL.createObjectURL(blob);return 'l:'+k}

  /* ---------- fotos y videos ---------- */
  function aBlob(c,t){return new Promise(function(ok){c.toBlob(ok,t,.85)})}
  async function lienzo(img,w,h,W,H){  /* W y H: recorta a esa medida; sin ellos, conserva la proporción */
    var c=document.createElement('canvas'),e,x;if(W){e=Math.max(W/w,H/h)}else{e=Math.min(1,1400/Math.max(w,h));W=Math.round(w*e);H=Math.round(h*e)}
    c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.imageSmoothingQuality='high';x.drawImage(img,(W-w*e)/2,(H-h*e)/2,w*e,h*e);
    var b=await aBlob(c,'image/webp');return b&&b.type==='image/webp'?b:await aBlob(c,'image/jpeg')}
  async function foto(f){var b;try{b=await createImageBitmap(f)}catch(e){throw new Error('No se pudo abrir esta foto. Guárdala como JPG o PNG y vuelve a intentarlo.')}return lienzo(b,b.width,b.height)}
  function cuadro(f){return new Promise(function(ok,no){var v=document.createElement('video'),u=URL.createObjectURL(f);v.muted=true;v.playsInline=true;v.preload='auto';v.onloadeddata=function(){v.currentTime=Math.min(.6,(v.duration||1)/3)};v.onseeked=function(){lienzo(v,v.videoWidth,v.videoHeight,540,960).then(ok,no)};v.onerror=function(){no(new Error('No se pudo abrir este video. Usa un archivo MP4.'))};v.src=u})}

  /* ---------- acceso a las listas ---------- */
  function lista(g){return ED.sec==='videos'?ED.d.videos.grupos[g].l:ED.d[ED.sec].lista}
  function item(){return ED.it&&lista(ED.it.g)[ED.it.i]}
  function nombre(s,x){return (s==='pacientes'?x.n:x.t)||(s==='pacientes'?'Paciente sin nombre':s==='animales'?'Animal sin nombre':s==='videos'?'Video sin título':'Reel sin título')}
  function falta(s,x){if(s==='animales'&&!(x.t||'').trim()||s==='pacientes'&&!(x.n||'').trim())return 'Falta el nombre';if(s==='videos'&&!x.id||s==='reels'&&!igId(x.url))return 'Falta el enlace';if((s==='videos'||s==='reels')&&!(x.t||'').trim())return 'Falta el título';return ''}
  function mini(s,x){if(s==='animales')return spPic(x,'s','');if(s==='pacientes')return paPic(x,'');if(s==='videos')return x.id?ytImg(x):'';var id=igId(x.url),u=med(x.foto)||(RB[id]||{}).img;return u?'<img src="'+esc(u)+'" alt="">':''}

  /* ---------- cambios: se ven al momento en la página, se guardan con el botón ---------- */
  function cambio(){ED.dirty=true;ED.fase='';pie();clearTimeout(ED.t);ED.t=setTimeout(function(){CT.set(ED.sec,ED.d[ED.sec]);mem('sacha-borrador',ED.d)},200)}
  function abreDatos(){SECS.forEach(function(k){ED.d[k]=cp(CT.now[k])})}

  function boton(t,at,cls){return '<button type="button" class="ed-b1 '+(cls||'')+'" '+at+'>'+t+'</button>'}
  function campo(k,l,v,o){o=o||{};var id='ed-'+k,ay=o.ay?'<small id="'+id+'-a">'+o.ay+'</small>':'',at=' id="'+id+'" data-ed-k="'+k+'"'+(o.max?' maxlength="'+o.max+'"':'')+(o.ay?' aria-describedby="'+id+'-a"':'');
    return '<div class="ed-c"><label for="'+id+'">'+l+'</label>'+(o.area?'<textarea rows="'+o.area+'"'+at+'>'+esc(v||'')+'</textarea>':o.op?'<select'+at+'>'+o.op.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>':'<input type="'+(o.tipo||'text')+'" autocomplete="off"'+at+(o.ph?' placeholder="'+o.ph+'"':'')+' value="'+esc(v||'')+'">')+ay+'<p class="ed-e" hidden></p></div>'}
  function archivo(k,t,ac){return '<label class="ed-b1 ed-up">'+t+'<input type="file" accept="'+ac+'" data-ed-file="'+k+'"></label>'}

  function filas(L,g){var s=ED.sec;return '<ol class="ed-l" data-ed-g="'+(g===undefined?'':g)+'">'+L.map(function(x,i){var m=mini(s,x),f=falta(s,x),sub=s==='animales'?x.sci:s==='pacientes'?x.sp:'';return '<li class="ed-r is-'+s+'"><button type="button" class="ed-g" aria-label="Mover '+esc(nombre(s,x))+'. Usa las flechas arriba y abajo"><i></i></button><button type="button" class="ed-o" data-ed-abre="'+i+'"><span class="ed-m">'+m+'</span><span class="ed-n"><b>'+esc(nombre(s,x))+'</b>'+(f?'<small class="ed-fa">'+f+'</small>':sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+ico('i-right')+'</button></li>'}).join('')+'</ol>'}
  function vLista(){
    var s=ED.sec,c=ED.d[s],h='';
    h+='<p class="ed-i">'+{animales:'Toca un animal para cambiar su foto o sus textos.',pacientes:'Toca un paciente para cambiar su foto o su historia.',videos:'Toca un video para cambiarlo. Los videos se ven en la página con el reproductor de YouTube.',reels:'Toca un reel para cambiarlo. Al tocarlo en la página se abre el reproductor de Instagram.'}[s]+' Para cambiar el orden, arrástralo desde los puntos de la izquierda.</p>';
    if(s==='videos'){h+=c.grupos.map(function(g,i){return '<div class="ed-gr"><div class="ed-grh"><div class="ed-c"><label for="ed-g'+i+'">'+(c.grupos.length>1?'Nombre de la lista '+(i+1):'Nombre de la lista')+'</label><input id="ed-g'+i+'" data-ed-gn="'+i+'" maxlength="30" autocomplete="off" value="'+esc(g.n.trim())+'"></div>'+(c.grupos.length>1?boton('Quitar lista','data-ed-gx="'+i+'"','ed-q'):'')+'</div>'+filas(g.l,i)+boton(ico('i-plus')+'Añadir video','data-ed-mas="'+i+'"','ed-mas')+'</div>'}).join('');if(c.grupos.length<4)h+=boton(ico('i-plus')+'Añadir otra lista','data-ed-gm','ed-mas')}
    else h+=filas(c.lista)+boton(ico('i-plus')+{animales:'Añadir animal',pacientes:'Añadir paciente',reels:'Añadir reel'}[s],'data-ed-mas=""','ed-mas');
    if(s!=='pacientes')h+='<details class="ed-d"'+(ED.cab?' open':'')+'><summary>Título y texto de la sección</summary>'+campo('titulo','Título',c.titulo,{max:90})+campo('texto','Texto',c.texto,{area:3,max:400})+'</details>';
    h+='<details class="ed-d"><summary>Llevar los cambios a otra copia de la web</summary><p>'+(CT.IA?'Lo que guardas aquí se ve en este enlace.':'Lo que guardas aquí se ve solo en este navegador.')+' Para pasarlo a la web de la fundación, descarga este archivo y descomprímelo dentro de la carpeta del sitio.</p>'+boton('Descargar los cambios','data-ed-zip')+'</details>';
    h+='<div class="ed-z">'+(js(CT.limpia[s](c,CT.base[s]))!==js(fondo(s))?boton('Volver al contenido original','data-ed-orig','ed-q'):'')+boton('Ocultar los botones de editar','data-ed-oculta','ed-q')+'</div>';
    return h}

  function vFicha(){
    var s=ED.sec,x=item(),h='<button type="button" class="ed-v" data-ed-vuelve>'+ico('i-left')+'Volver a la lista</button>',u,orig;
    if(s==='animales'||s==='pacientes'){
      u=s==='animales'?spImg(x,''):med(x.foto);orig=s==='animales'&&x.foto&&x.f;
      h+='<div class="ed-ph" data-ed-drop="foto">'+(u?'<div class="ed-fr"><button type="button" class="ed-fo" id="edFo" aria-label="Elegir qué parte de la foto se ve siempre. Usa las flechas"><img src="'+esc(u)+'" alt="" draggable="false"><i style="left:'+x.pos.split(' ')[0]+';top:'+x.pos.split(' ')[1]+'"></i></button></div><p>Toca la parte de la foto que siempre debe verse.</p>':'<p class="ed-nof">Todavía no tiene foto.</p>')+'<div class="ed-a">'+archivo('foto',u?'Cambiar foto':'Subir foto','image/*')+(orig?boton('Volver a la foto original','data-ed-fo0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'}
    if(s==='animales')h+=campo('t','Nombre',x.t,{max:40})+campo('sci','Nombre científico',x.sci,{max:60})+campo('k','Frase destacada',x.k,{area:2,max:160})+campo('d','Descripción',x.d,{area:3,max:420})+campo('do','Haz esto',(x.do||[]).join('\n'),{area:4,ay:'Escribe un consejo en cada línea.'})+campo('dont','No hagas esto',(x.dont||[]).join('\n'),{area:4,ay:'Escribe un consejo en cada línea.'})+campo('ani','Tipo de animal',x.ani,{op:ANIS.map(function(a){return [a.id,a.title]}),ay:'Se usa en el botón «Reportar este animal».'})+campo('cred','Crédito de la foto',x.cred,{max:120,ay:'Por ejemplo, «Foto: Proyecto Sacha». Puede quedar vacío.'});
    if(s==='pacientes')h+=campo('n','Nombre',x.n,{max:40})+campo('sp','Especie',x.sp,{max:40})+campo('story','Historia',x.story,{area:4,max:260});
    if(s==='videos'){h+=campo('enlace','Enlace del video en YouTube',x._r!==undefined?x._r:x.id?ytUrl(x):'',{tipo:'url',ph:'https://www.youtube.com/watch?v=…'})+campo('t','Título',x.t,{max:120});if(ED.d.videos.grupos.length>1)h+=campo('grupo','Lista',ED.it.g,{op:ED.d.videos.grupos.map(function(g,i){return [i,g.n.trim()||'Lista '+(i+1)]})});
      h+='<div class="ed-ph" data-ed-drop="foto"><p class="ed-lb">Portada</p>'+(x.id?'<div class="ed-fr is-w">'+ytImg(x)+'</div>':'')+(CT.IA&&!x.foto&&!YB[x.id]?'<p>En este enlace de Claude no se puede traer la portada de YouTube: súbela aquí. En la web de la fundación aparece sola.</p>':'')+'<div class="ed-a">'+archivo('foto',x.foto?'Cambiar portada':'Subir otra portada','image/*')+(x.foto?boton('Usar la de YouTube','data-ed-fo0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'}
    if(s==='reels'){var id=igId(x.url),b=RB[id]||{},im=med(x.foto)||b.img,v=med(x.vid)||b.vid;
      h+=campo('enlace','Enlace del reel en Instagram',x._r!==undefined?x._r:x.url,{tipo:'url',ph:'https://www.instagram.com/reel/…'})+campo('t','Título',x.t,{max:90})+
      '<div class="ed-ph" data-ed-drop="vid"><p class="ed-lb">Video que se mueve en el carrusel</p>'+(v?'<div class="ed-fr is-v"><video src="'+esc(v)+'" muted loop autoplay playsinline></video></div>':'<p>Instagram no deja copiar el video desde aquí. Sube el archivo original (MP4 vertical, hasta 30 MB) para que se mueva; sin él se muestra solo la portada.</p>')+'<div class="ed-a">'+archivo('vid',v?'Cambiar video':'Subir video','video/mp4,video/webm')+(x.vid?boton('Quitar el video','data-ed-vi0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'+
      '<div class="ed-ph" data-ed-drop="foto"><p class="ed-lb">Portada</p>'+(im?'<div class="ed-fr is-v"><img src="'+esc(im)+'" alt=""></div>':'')+'<div class="ed-a">'+archivo('foto',im?'Cambiar portada':'Subir portada','image/*')+(x.foto&&b.img?boton('Volver a la portada original','data-ed-fo0','ed-q'):'')+'</div><p class="ed-e" hidden></p></div>'}
    return h+'<div class="ed-z">'+boton({animales:'Quitar este animal',pacientes:'Quitar este paciente',videos:'Quitar este video',reels:'Quitar este reel'}[s],'data-ed-quita','ed-q ed-rojo')+'</div>'}

  function pie(){if(!ed)return;var f=$('#edF'),m=ED.fase,h;
    if(m==='guardando')h='<p role="status">Guardando…</p>';
    else if(m==='cerrar')h='<p role="status">¿Guardar los cambios antes de cerrar?</p>'+boton('Cerrar sin guardar','data-ed-des="1"')+boton('Guardar','data-ed-guarda="1"','is-ok');
    else if(m.slice(0,6)==='error:')h='<p role="alert" class="ed-fa">'+esc(m.slice(6))+'</p>'+boton('Guardar','data-ed-guarda','is-ok');
    else if(ED.dirty)h='<p role="status">Cambios sin guardar</p>'+boton('Descartar','data-ed-des')+boton('Guardar','data-ed-guarda','is-ok');
    else h='<p role="status">'+(m==='listo'?'Cambios guardados':'Los cambios se ven al momento en la página.')+'</p>';
    f.innerHTML=h}
  function pinta(foco){
    $$('[data-ed-tab]',ed).forEach(function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-ed-tab')===ED.sec))});
    var b=$('#edB'),y=b.scrollTop,fi=!!item();if(!fi)ED.it=null;b.innerHTML=fi?vFicha():vLista();b.scrollTop=foco==='igual'?y:0;pie();
    if(foco&&foco!=='igual'){var e=$(foco,ed);if(e)e.focus()}}
  function error(el,t){var c=el.closest('.ed-c,.ed-ph'),p=c&&$('.ed-e',c);if(!p)return;p.textContent=t;p.hidden=!t;var i=$('[data-ed-k]',c);if(i)i.setAttribute('aria-invalid',String(!!t))}

  function crea(){
    if(ed)return;ed=document.createElement('aside');ed.className='ed';ed.id='ed';ed.hidden=true;ed.setAttribute('role','dialog');ed.setAttribute('aria-label','Editar la web');ed.setAttribute('data-lenis-prevent','');
    ed.innerHTML='<div class="ed-h"><h2 tabindex="-1" id="edH">Editar la web</h2><button type="button" class="ed-x" data-ed-cierra aria-label="Cerrar el editor">'+ico('i-close')+'</button></div><div class="ed-t" role="tablist" aria-label="Qué quieres editar">'+SECS.map(function(k){return '<button type="button" role="tab" data-ed-tab="'+k+'">'+NOM[k]+'</button>'}).join('')+'</div><div class="ed-b" id="edB"></div><div class="ed-f" id="edF"></div>';
    document.body.appendChild(ed);
    ed.addEventListener('click',clic);ed.addEventListener('input',entra);ed.addEventListener('change',entra);ed.addEventListener('pointerdown',baja);ed.addEventListener('keydown',tecla);
    ed.addEventListener('focusout',function(e){var k=e.target.getAttribute&&e.target.getAttribute('data-ed-k');if(k==='enlace')valida(e.target);if(k==='titulo'&&!e.target.value.trim()){e.target.value=ED.d[ED.sec].titulo=CT.base[ED.sec].titulo;cambio()}});
    ed.addEventListener('dragover',function(e){if(e.target.closest('[data-ed-drop]'))e.preventDefault()});
    ed.addEventListener('drop',function(e){var z=e.target.closest('[data-ed-drop]'),f=e.dataTransfer&&e.dataTransfer.files[0];if(!z)return;e.preventDefault();if(f)recibe(/^video/.test(f.type)?'vid':'foto',f,z)});
  }
  function valida(el){var s=ED.sec,v=el.value.trim(),ok=!v||(s==='videos'?ytId(v):igId(v));error(el,ok?'':s==='videos'?'Este enlace no es de un video de YouTube. Cópialo desde el botón Compartir del video.':'Este enlace no es de un reel de Instagram. Cópialo desde el botón Compartir del reel.')}
  function abre(sec,sinIr){crea();if(ed.hidden){if(!ED.dirty)abreDatos();ed.hidden=false;document.documentElement.classList.add('ed-on')}ED.it=null;cambiaTab(sec||ED.sec,sinIr);$('#edH').focus({preventScroll:true})}
  function cambiaTab(s,sinIr){ED.sec=s;ED.it=null;ED.cab=false;pinta();if(sinIr||innerWidth<900)return;if(s==='pacientes')setTab('pad');go(IR[s])}
  function cierra(ya){if(ED.dirty&&!ya){ED.fase='cerrar';pie();var b=$('[data-ed-guarda]',ed);if(b)b.focus();return}ed.hidden=true;ED.fase='';document.documentElement.classList.remove('ed-on');var p=$('[data-ed="'+ED.sec+'"]');if(p)p.focus({preventScroll:true})}
  function seguro(b,t,fn){if(b._si){b._si=0;fn();return}b._si=1;var o=b.innerHTML;b.textContent=t;setTimeout(function(){if(b._si&&b.isConnected){b._si=0;b.innerHTML=o}},4000)}
  function descarta(){ED.dirty=false;clearTimeout(ED.t);mem('sacha-borrador',null);aplica();abreDatos()}

  async function guarda(cerrar){
    for(var a=0;a<SECS.length;a++){var s=SECS[a],gs=s==='videos'?ED.d.videos.grupos.map(function(g){return g.l}):[ED.d[s].lista];
      for(var g=0;g<gs.length;g++)for(var i=0;i<gs[g].length;i++)if(falta(s,gs[g][i])){ED.sec=s;ED.it={g:g,i:i};ED.fase='error:'+falta(s,gs[g][i])+'. Complétalo o quítalo de la lista.';pinta();var c=$(s==='pacientes'?'#ed-n':(s==='videos'&&!gs[g][i].id||s==='reels'&&!igId(gs[g][i].url))?'#ed-enlace':'#ed-t',ed);if(c){c.setAttribute('aria-invalid','true');c.focus()}return}}
    ED.fase='guardando';pie();
    try{
      if(CT.IA&&!ED.listo)throw {t:'Todavía no se cargó lo guardado. Espera unos segundos y vuelve a intentarlo.'};
      for(var j=0;j<SECS.length;j++){var k=SECS[j],n=CT.limpia[k](ED.d[k],CT.base[k]),igual=js(n)===js(fondo(k)),antes=ED.sav[k]?js(CT.limpia[k](ED.sav[k],CT.base[k])):'';
        if(igual?!antes:js(n)===antes)continue;await escribe(k,igual?null:n);if(igual)delete ED.sav[k];else ED.sav[k]=n}
      ED.dirty=false;clearTimeout(ED.t);mem('sacha-borrador',null);if(CT.IA)mem('sacha-contenido',ED.sav);aplica();abreDatos();ED.fase='listo';if(cerrar){cierra(true);toast('Cambios guardados')}else pinta('igual')
    }catch(e){ED.fase='error:'+(e.t||(e.code==='invalid_argument'||e.code==='not_granted'?'Tu cuenta no tiene permiso para guardar en este enlace.':e.code==='quota_exceeded'?'Ya no hay espacio para guardar más. Quita algún elemento.':'No se pudo guardar. Revisa tu conexión y vuelve a intentarlo.'));pie()}}

  async function recibe(k,f,zona){
    var x=item(),s=ED.sec,l=$('.ed-up',zona);if(!x||zona.classList.contains('is-w8'))return;zona.classList.add('is-w8');error(zona,'');if(l)l.firstChild.nodeValue=k==='vid'?'Subiendo video…':'Subiendo foto…';
    try{
      if(k==='vid'){if(s!=='reels'||!/^video\/(mp4|webm)$/.test(f.type))throw new Error('Usa un video MP4.');if(f.size>30*1048576)throw new Error('El video pesa más de 30 MB. Usa uno más corto o más liviano.');
        var c=!x.foto&&!(RB[igId(x.url)]||{}).img?await cuadro(f):null;x.vid=await sube(f);if(c)x.foto=await sube(c)}
      else{if(f.type&&!/^image\//.test(f.type))throw new Error('Elige una foto JPG o PNG.');x.foto=await sube(await foto(f));if(s==='animales')x.cred='';if(x.pos)x.pos='50% 50%'}
      cambio();if(item()===x)pinta('igual')
    }catch(e){zona.classList.remove('is-w8');if(l&&l.isConnected)l.firstChild.nodeValue='Elegir otro archivo';error(zona,e.message&&!e.code?e.message:'No se pudo subir el archivo. Vuelve a intentarlo.')}}

  function mueve(L,a,b){L.splice(b,0,L.splice(a,1)[0])}
  function grupoDe(el){var g=el.closest('[data-ed-g]').getAttribute('data-ed-g');return g===''?undefined:+g}
  function clic(e){
    var b=e.target.closest('button');if(!b)return;var at=function(n){return b.getAttribute('data-ed-'+n)},x=item(),L;
    if(b.id==='edFo'){if(e.detail===0)return;var r=b.getBoundingClientRect();punto(b,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);return}
    if(b.hasAttribute('data-ed-cierra'))return cierra();
    if(at('tab'))return cambiaTab(at('tab'));
    if(at('abre')){ED.it={g:grupoDe(b),i:+at('abre')};return pinta('[data-ed-vuelve]')}
    if(b.hasAttribute('data-ed-vuelve')){var v=ED.it;ED.it=null;pinta();var o=$('[data-ed-g="'+(v.g===undefined?'':v.g)+'"] [data-ed-abre="'+v.i+'"]',ed);if(o){o.focus({preventScroll:true});o.scrollIntoView({block:'nearest'})}return}
    if(at('mas')!==null){var g=at('mas')===''?undefined:+at('mas');L=lista(g);L.push({animales:{f:'',t:'',sci:'',k:'',d:'',do:[],dont:[],ani:'nose',pos:'50% 50%',foto:'',cred:''},pacientes:{n:'',sp:'',story:'',pos:'50% 50%',foto:''},videos:{id:'',t:'',foto:''},reels:{url:'',t:'',foto:'',vid:''}}[ED.sec]);ED.it={g:g,i:L.length-1};cambio();return pinta(ED.sec==='videos'||ED.sec==='reels'?'#ed-enlace':ED.sec==='animales'?'#ed-t':'#ed-n')}
    if(b.hasAttribute('data-ed-quita'))return seguro(b,'Toca otra vez para quitarlo',function(){lista(ED.it.g).splice(ED.it.i,1);ED.it=null;cambio();pinta('#edB button')});
    if(b.hasAttribute('data-ed-gm')){ED.d.videos.grupos.push({n:'Lista '+(ED.d.videos.grupos.length+1),l:[]});cambio();return pinta('#ed-g'+(ED.d.videos.grupos.length-1))}
    if(at('gx')!==null)return seguro(b,'¿Quitar con sus videos?',function(){ED.d.videos.grupos.splice(+at('gx'),1);cambio();pinta('igual')});
    if(b.hasAttribute('data-ed-fo0')){x.foto='';if(ED.sec==='animales'){var o0=CT.base.animales.lista.filter(function(y){return y.f===x.f})[0];if(o0){x.pos=o0.pos;x.cred=o0.cred}}cambio();return pinta('igual')}
    if(b.hasAttribute('data-ed-vi0')){x.vid='';cambio();return pinta('igual')}
    if(b.hasAttribute('data-ed-orig'))return seguro(b,'Toca otra vez para confirmar',function(){ED.d[ED.sec]=cp(fondo(ED.sec));cambio();pinta()});
    if(b.hasAttribute('data-ed-oculta')){ED.ocultos=true;pon();if(!ED.dirty)cierra();else cierra();toast('Al recargar la página vuelven a aparecer');return}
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
    if(k==='do'||k==='dont')x[k]=t.value.split('\n');
    else if(k==='enlace'){x._r=t.value;var antes=ED.sec==='videos'?x.id:igId(x.url),ya;if(ED.sec==='videos')ya=x.id=ytId(t.value);else{x.url=igId(t.value)?t.value.trim():'';ya=igId(x.url)}if(ya||!t.value)error(t,'');cambio();if(ya!==antes&&ya){var p=t.selectionStart;pinta('igual');var q=$('#ed-enlace');q.focus();try{q.setSelectionRange(p,p)}catch(er){}}return}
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
      async function pasa(x){for(var k in x){var v=x[k];if(v&&typeof v==='object')await pasa(v);else if((k==='foto'||k==='vid')&&/^[al]:/.test(v)){if(!visto[v]){var bl=v.charAt(0)==='a'?await (await fetch(med(v))).blob():await kv('readonly',function(s){return s.get('m:'+v.slice(2))});var ex={'image/webp':'webp','image/jpeg':'jpg','image/png':'png','video/mp4':'mp4','video/webm':'webm'}[bl.type]||'webp';visto[v]='assets/editor/'+v.slice(2)+'.'+ex;fs.push({n:visto[v],b:new Uint8Array(await bl.arrayBuffer())})}x[k]=visto[v]}}}
      await pasa(c);fs.unshift({n:'contenido.json',b:new TextEncoder().encode(JSON.stringify(c,null,1))});var z=hazZip(fs),nm='contenido-sacha.zip';
      if(CT.IA){var d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:nm,data:z})}
      else{var a=document.createElement('a');a.href=URL.createObjectURL(z);a.download=nm;document.body.appendChild(a);a.click();a.remove()}
      b.textContent='Descargado'
    }catch(e){b.textContent=e&&e.code==='declined'?o:'No se pudo descargar'}
    b.disabled=false;setTimeout(function(){if(b.isConnected)b.textContent=o},3000)}

  /* ---------- botones «Editar» en cada sección ---------- */
  function pon(){$$('.ed-p').forEach(function(x){x.remove()});if(!ED.ok||ED.ocultos)return;
    SECS.forEach(function(k){var s=$('#'+IR[k]),b=document.createElement('button');b.type='button';b.className='ed-p'+(k==='reels'?' is-dark':'');b.setAttribute('data-ed',k);b.innerHTML=ico('i-edit')+'Editar '+NOM[k].toLowerCase();b.addEventListener('click',function(){abre(k)});s.appendChild(b)})}
  function recupera(){var d=mem('sacha-borrador');if(!d||!ED.ok)return;try{SECS.forEach(function(k){CT.limpia[k](d[k],CT.base[k]);});}catch(e){mem('sacha-borrador',null);return}
    ED.d=d;ED.dirty=true;SECS.forEach(function(k){CT.set(k,d[k])});onPreDone(function(){abre(ED.sec,true);ED.fase='error:Recuperamos los cambios que no habías guardado.';pie()})}
  addEventListener('beforeunload',function(e){if(ED.dirty){mem('sacha-borrador',ED.d);e.preventDefault()}});

  (async function(){
    try{
      if(CT.IA){
        ED.db=await claude.use('db');if(!ED.db)return;
        ED.db.collection('sitio').onSnapshot(function(q){
          if(q.metadata.fromCache&&!ED.listo||ED.fase==='guardando')return;var c={};q.docs.forEach(function(x){var v=x.data();if(SECS.indexOf(x.id)>=0&&v&&v.c)c[x.id]=cp(v.c)});
          ED.listo=true;var nuevo=js(c)!==js(ED.sav);ED.sav=c;mem('sacha-contenido',c);if(ED.dirty)return;aplica();if(nuevo&&ed&&!ed.hidden){abreDatos();pinta('igual')}
        },function(){});
        ED.as=await claude.use('assets');var u=await claude.use('user');ED.ok=!!ED.as||!!(u&&u.canEdit&&await u.canEdit())
      }else{
        ED.ok=location.protocol==='file:'||/^(localhost|127\.|\[::1\])/.test(location.hostname)||/^#editar\b/.test(location.hash);
        if(/^http/.test(location.protocol))try{var r=await fetch('contenido.json',{cache:'no-cache'});if(r.ok)ED.file=await r.json()||{}}catch(e){}
        if(ED.ok)try{ED.sav=await leeLocal()}catch(e){}
        ED.listo=true;aplica();
        addEventListener('hashchange',async function(){if(/^#editar\b/.test(location.hash)){if(!ED.ok){ED.ok=true;try{ED.sav=await leeLocal()}catch(e){}aplica();pon()}abre(ED.sec,true)}})
      }
      pon();recupera();if(ED.ok&&!ED.dirty&&/^#editar\b/.test(location.hash))onPreDone(function(){abre(ED.sec,true)})
    }catch(e){}
  })();
})();

document.documentElement.classList.add('ready');
})();

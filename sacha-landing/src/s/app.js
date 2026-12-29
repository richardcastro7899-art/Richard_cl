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
   "url": "https://www.instagram.com/reel/Dg6Wo-fofyD/",
   "t": "Bebés que se recuperan en la incubadora",
   "img": "assets/redes/Dg6Wo-fofyD.webp",
   "vid": "assets/redes/Dg6Wo-fofyD.mp4",
   "full": "assets/redes/completo/Dg6Wo-fofyD.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/DhVROurs6fj/",
   "t": "Volvimos a Mamey, en la parroquia Progreso",
   "img": "assets/redes/DhVROurs6fj.webp",
   "vid": "assets/redes/DhVROurs6fj.mp4",
   "full": "assets/redes/completo/DhVROurs6fj.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/DgYzwF0xODj/",
   "t": "¿Qué hacer si encuentras un volantón?",
   "img": "assets/redes/DgYzwF0xODj.webp",
   "vid": "assets/redes/DgYzwF0xODj.mp4",
   "full": "assets/redes/completo/DgYzwF0xODj.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/Dg5jylioW-w/",
   "t": "Más de 3 km de lodo para llegar a los animales",
   "img": "assets/redes/Dg5jylioW-w.webp",
   "vid": "assets/redes/Dg5jylioW-w.mp4",
   "full": "assets/redes/completo/Dg5jylioW-w.mp4"
  },
  {
   "url": "https://www.instagram.com/reel/ChhfCvXj5zw/",
   "t": "Curamos a un ocelote herido en Bucay",
   "img": "assets/redes/ChhfCvXj5zw.webp",
   "vid": "assets/redes/ChhfCvXj5zw.mp4",
   "full": "assets/redes/completo/ChhfCvXj5zw.mp4"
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

/* ======================  SACHA EN LAS NOTICIAS  ======================
   Portadas compuestas con notas reales: titular, medio y fecha son los publicados; cada una abre el artículo original.
   Las fotos son de Proyecto Sacha (sus reels, su canal de YouTube o las que el medio acredita como cortesía suya), no de los
   medios, y tampoco se usan sus logotipos. En el inicio van siempre NPN portadas; todas están en «Todas las noticias».
   m: medio · t: titular · d: entrada (se ve en la portada grande) · f: fecha · pag: la imagen es una página escaneada */
var MEDIOS={'expreso.ec':'Expreso','extra.ec':'Extra','eluniverso.com':'El Universo','elcomercio.com':'El Comercio','primicias.ec':'Primicias','vistazo.com':'Vistazo','eltelegrafo.com.ec':'El Telégrafo','ecuavisa.com':'Ecuavisa','teleamazonas.com':'Teleamazonas','mongabay.com':'Mongabay','gk.city':'GK','metroecuador.com.ec':'Metro','lahora.com.ec':'La Hora','elmercurio.com.ec':'El Mercurio','larepublica.ec':'La República','kchcomunicacion.com':'KCH FM','orato.world':'Orato'};
CT.def('prensa',{titulo:$('#prT').textContent,texto:$('#prP').textContent,lista:[
 {m:'Primicias',t:'‘Godzilla’, la pequeña iguana de Galápagos que deambulaba por las calles de Guayaquil',d:'Ciudadanos reportaron que no sería la primera iguana de Galápagos que han visto caminar por las calles de Guayaquil.',f:'2026-05-16',url:'https://www.primicias.ec/sociedad/iguana-galapagos-calle-guayaquil-delito-policia-ambiente-godzilla-122949/',foto:'assets/prensa/iguana.webp'},
 {m:'Expreso',t:'Proyecto Sacha trabaja por la biodiversidad del Ecuador: ¿Cómo lo hacen?',d:'La fundación ha ayudado a 4.000 animales silvestres. Capacitan a empresas para el cuidado de la fauna y el medio ambiente',f:'2025-01-09',url:'https://www.expreso.ec/buenavida/proyecto-sacha-biodiversidad-ecuador-227439.html',foto:'assets/prensa/comunidades.webp'},
 {m:'El Comercio',t:'Rescatan a un ocelote bebé en Guayas: llegó con neumonía y su pronóstico es reservado',d:'El tratamiento del ocelote supera los 120 dólares diarios y el Proyecto Sacha busca donaciones para cubrir los gastos.',f:'2026-10-29',url:'https://www.elcomercio.com/actualidad/ecuador/rescatan-a-un-ocelote-bebe-en-guayas-llego-con-neumonia-y-su-pronostico-es-reservado/',foto:'assets/prensa/ocelote-bebe.webp'},
 {m:'KCH FM',t:'Lluvias por El Niño triplican la llegada de animales silvestres a rehabilitación en Guayaquil',f:'2026-12-17',url:'https://kchcomunicacion.com/2026/12/17/lluvias-por-el-nino-triplican-la-llegada-de-animales-silvestres-a-rehabilitacion-en-guayaquil/',foto:'assets/prensa/lluvias.webp'},
 {m:'Mongabay',t:'Leucemia y moquillo: las enfermedades de animales domésticos que acechan al ocelote en Ecuador',f:'2026-07-22',url:'https://es.mongabay.com/2026/07/leucemia-moquillo-enfermedades-animales-domesticos-acechan-ocelote-ecuador/',foto:'assets/prensa/ocelote-venda.webp'},
 {m:'El Universo',t:'Ocelote bebé y un mono aullador, encontrados con signos de desnutrición y lesiones',d:'Proyecto Sacha ha recibido 109 animales en lo que va del 2024, la mayoría afectados gravemente por actividades generadas por humanos.',f:'2024-01-27',url:'https://www.eluniverso.com/guayaquil/comunidad/fauna-ocelote-bebe-mono-aullador-proyecto-sacha-guayaquil-guayas-dos-mangas-nota/',foto:'assets/prensa/ocelote-pata.webp'},
 {m:'Expreso',t:'Proyecto Sacha se apresta a inaugurar un centro de rehabilitación de fauna silvestre',d:'El complejo se ubica en un área aledaña a Bajada de Chanduy',f:'2023-01-13',url:'https://www.expreso.ec/buenavida/proyecto-sacha-apresta-inaugurar-centro-rehabilitacion-fauna-silvestre-147100.html',foto:'assets/prensa/refugio.webp'},
 {m:'Vistazo',t:'Sofía, la monita chorongo que sobrevivió a ser traficada y retenida como “mascota” en Guayaquil',f:'2024-05-22',url:'https://www.vistazo.com/sostenibilidad/sofia-la-monita-chorongo-que-sobrevivio-a-ser-traficada-y-retenida-como-mascota-en-guayaquil-ED7371363',foto:'assets/prensa/chorongo.webp'},
 {m:'Vistazo',t:'Meg: la bebé ocelote en peligro por la quema de plantaciones y mascotización',f:'2024-03-12',url:'https://www.vistazo.com/sostenibilidad/meg-la-bebe-ocelote-en-peligro-por-la-quema-de-plantaciones-y-mascotizacion-CK6972334',foto:'assets/prensa/ocelote-cria.webp'},
 {m:'Primicias',t:'Sacha, el ocelote que inspiró un espacio para cuidar de la fauna silvestre',f:'2022-06-14',url:'https://www.primicias.ec/noticias/tecnologia/sacha-ocelote-espacio-cuidar-fauna-silvestre/',foto:'assets/prensa/sacha.webp'},
 {m:'Orato',t:'Veterinarian fights to give Ecuadorian wildlife a second chance through the Sacha Project',l:'en',f:'2022-05-19',url:'https://orato.world/2022/05/19/veterinarian-fights-to-give-ecuadorian-wildlife-a-second-chance-through-the-sacha-project',foto:'assets/prensa/perezoso.webp'},
 {m:'El Universo',t:'Más de 700 animales silvestres, perjudicados por actividades humanas, fueron atendidos por Proyecto Sacha en Guayaquil',f:'2020-02-03',url:'https://www.eluniverso.com/noticias/2020/02/03/nota/7722975/fundacion-sacha-proyecto-direccion/',foto:'assets/prensa/halcon.webp'},
 {m:'El Telégrafo',t:'Proyecto Sacha ha salvado a más de 110 animales silvestres',f:'2018-11-02',url:'https://www.eltelegrafo.com.ec/noticias/sociedad/220/proyectosacha-rescate-animales-silvestres',foto:'assets/prensa/crias.webp'}
]},renderPrensa);
function prMedio(u){var h=(/^https?:\/\/([^\/?#]+)/i.exec(u)||[])[1],k=h&&Object.keys(MEDIOS).filter(function(d){return h.toLowerCase()===d||h.toLowerCase().slice(-d.length-1)==='.'+d})[0];return k?MEDIOS[k]:''}
function prFecha(f){var p=f.split('-');return p.length<3?'':+p[2]+' de '+['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][p[1]-1]+' de '+p[0]}
function prCard(x,i,big){
  var f=prFecha(x.f),im=med(x.foto),pag=x.pag&&im,
    cab='<span class="np-m">'+esc(x.m)+'</span><span class="np-l"><time'+(f?' datetime="'+x.f+'"':'')+'>'+f+'</time><span>'+(pag?'Ver portada':'Leer'+ico('i-arrow-ur'))+'</span></span>',tit='<h3'+(x.l?' lang="'+x.l+'"':'')+'>'+esc(x.t)+'</h3>',
    cls='np-i'+(big?' is-big':'')+(pag?' is-pag':im?' has-ph':''),foto=im?'<span class="np-f"><img src="'+esc(im)+'" alt="" loading="lazy" decoding="async" style="object-position:'+(pag?'50% 0':x.pos)+'"></span>':'';
  if(pag)return '<li class="'+cls+'"><button type="button" data-np="'+i+'" aria-haspopup="dialog">'+foto+'<span class="np-c">'+cab+tit+'</span></button></li>';
  return '<li class="'+cls+'"><a href="'+esc(x.url)+'" target="_blank" rel="noopener" data-np="'+i+'">'+cab+tit+(big&&x.d?'<p class="np-d">'+esc(x.d)+'</p>':'')+foto+'</a></li>'}
var NPN=5;
function renderPrensa(){
  var c=CT.now.prensa,L=c.lista;CT.texto('#prT','#prP',c);$('#prensa').hidden=!L.length;
  $('#npA').innerHTML=L.slice(0,NPN).map(function(x,i){return prCard(x,i,!i)}).join('');
  $('#prMas').hidden=L.length<=NPN;if(HM.on)hmPinta()}

/* ---------- todas las noticias: de la más reciente a la más antigua, por año y de doce en doce ----------
   El inicio no crece aunque haya cientos. Tiene dirección propia (#noticias) y se cierra con el botón Atrás. */
var HM={on:false,a:'',q:'',p:0,n:12};
function hmLlano(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function hmPinta(foco){
  var T=CT.now.prensa.lista.map(function(x,i){return {x:x,i:i}}),A={},q=hmLlano(HM.q).split(/\s+/).filter(Boolean);
  T.forEach(function(o){var y=o.x.f.slice(0,4);if(y)A[y]=1});A=Object.keys(A).sort().reverse();if(HM.a&&A.indexOf(HM.a)<0)HM.a='';
  var L=T.filter(function(o){var t=hmLlano(o.x.t+' '+o.x.m+' '+o.x.d);return (!HM.a||o.x.f.slice(0,4)===HM.a)&&q.every(function(w){return t.indexOf(w)>=0})}).sort(function(a,b){return a.x.f<b.x.f?1:a.x.f>b.x.f?-1:a.i-b.i});
  var P=Math.max(1,Math.ceil(L.length/HM.n));HM.p=Math.min(HM.p,P-1);var de=HM.p*HM.n,V=L.slice(de,de+HM.n);
  $('#hmA').hidden=A.length<2;$('#hmA').innerHTML=[''].concat(A).map(function(y){return '<button type="button" data-hm-a="'+y+'" aria-pressed="'+(y===HM.a)+'">'+(y||'Todas')+'</button>'}).join('');
  $('#hmG').innerHTML=V.map(function(o){return prCard(o.x,o.i)}).join('');$('#hmG').hidden=!V.length;
  $('#hmN').textContent=L.length?L.length+(L.length===1?' noticia':' noticias'):'';
  $('#hmP').innerHTML=!L.length?'<p>No encontramos noticias con esa búsqueda.</p><button type="button" class="hm-b" data-hm-todo>Ver todas</button>':P<2?'':'<button type="button" class="hm-b" data-hm-p="-1"'+(HM.p?'':' disabled')+'>'+ico('i-left')+'Más recientes</button><p>'+(de+1)+' a '+(de+V.length)+' de '+L.length+'</p><button type="button" class="hm-b" data-hm-p="1"'+(HM.p<P-1?'':' disabled')+'>Más antiguas'+ico('i-right')+'</button>';
  if(foco){$('#hm').scrollTop=0;$('#hmT').focus({preventScroll:true})}
  if(window.gsap&&!reduced)gsap.fromTo('#hmG .np-i',{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:.45,stagger:.03,ease:'power3.out',clearProps:'all'})}
var hmLast=null;
function hmAbre(sinHist){
  if(HM.on||!CT.now.prensa.lista.length)return;HM.on=true;HM.a='';HM.q='';HM.p=0;$('#hmQ').value='';hmLast=document.activeElement;
  $('#hm').hidden=false;document.body.classList.add('lock');if(window.__lenis)__lenis.stop();hmPinta(true);
  if(!sinHist)try{history.pushState({hm:1},'','#noticias');HM.h=1}catch(e){HM.h=0}}
function hmCierra(){
  if(!HM.on)return;HM.on=false;$('#hm').hidden=true;$('#hmG').innerHTML='';document.body.classList.remove('lock');if(window.__lenis)__lenis.start();
  if(HM.h){HM.h=0;try{history.back()}catch(e){}}else if(/^#noticias$/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(hmLast&&hmLast.focus&&hmLast!==document.body)hmLast.focus({preventScroll:true})}
addEventListener('popstate',function(){if(HM.on){HM.h=0;hmCierra()}else if(/^#noticias$/.test(location.hash)&&!CT.panel){hmAbre(true);HM.h=1}});
if(/^#noticias$/.test(location.hash)&&!CT.panel)onPreDone(function(){hmAbre(true);go('prensa')});
document.addEventListener('click',function(e){
  if(e.target.closest('#prMas'))return hmAbre();if(!HM.on)return;var b=e.target.closest('#hm button');if(!b)return;
  if(b.id==='hmX')hmCierra();
  else if(b.hasAttribute('data-hm-a')){HM.a=b.getAttribute('data-hm-a');HM.p=0;hmPinta();var n=$('#hmA [aria-pressed="true"]');if(n)n.focus({preventScroll:true})}
  else if(b.hasAttribute('data-hm-p')){HM.p+=+b.getAttribute('data-hm-p');hmPinta(true)}
  else if(b.hasAttribute('data-hm-todo')){HM.a=HM.q='';$('#hmQ').value='';hmPinta(true)}});
$('#hmQ').addEventListener('input',function(){HM.q=this.value;HM.p=0;clearTimeout(HM.t);HM.t=setTimeout(function(){hmPinta()},160)});
document.addEventListener('keydown',function(e){
  if(!HM.on||!$('#npv').hidden)return;if(e.key==='Escape')return hmCierra();
  if(e.key==='Tab'){var l=$$('#hm a,#hm button,#hm input').filter(function(x){return !x.disabled&&x.offsetParent!==null}),a=l[0],z=l[l.length-1],q=document.activeElement;if(e.shiftKey&&(q===a||q.id==='hmT')){e.preventDefault();z.focus()}else if(!e.shiftKey&&q===z){e.preventDefault();a.focus()}}});

/* una portada escaneada se abre aquí mismo; al tocarla se amplía */
var prLast=null;
function prAbre(x){
  prLast=document.activeElement;var i=$('#npvI');i.src=med(x.foto);i.alt='Portada de '+x.m+': '+x.t;$('#npvT').textContent=x.t;$('#npvM').textContent=[x.m,prFecha(x.f)].filter(Boolean).join(', ');
  $('#npvA').hidden=!x.url;$('#npvA').href=x.url||'#';$('#npv').classList.remove('is-zoom');$('#npv').hidden=false;$('#npvB').scrollTop=0;document.body.classList.add('lock');$('#npvX').focus({preventScroll:true})}
function prCierra(){if($('#npv').hidden)return;$('#npv').hidden=true;$('#npvI').removeAttribute('src');if(!HM.on)document.body.classList.remove('lock');if(prLast)prLast.focus({preventScroll:true})}
document.addEventListener('click',function(e){
  var b=e.target.closest('button[data-np]');if(b){prAbre(CT.now.prensa.lista[+b.getAttribute('data-np')]);return}
  if(e.target.closest('#npvZ')){$('#npv').classList.toggle('is-zoom');return}
  if(e.target.closest('#npvX')||e.target.id==='npvB')prCierra()});
document.addEventListener('keydown',function(e){
  if($('#npv').hidden)return;if(e.key==='Escape')prCierra();
  if(e.key==='Tab'){var l=$$('#npv button,#npv a').filter(function(x){return !x.hidden}),i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(e.shiftKey?-1:1)+l.length)%l.length].focus()}});
renderPrensa();

/* ======================  PRIVACIDAD Y COOKIES  ======================
   La web no usa cookies propias, ni publicidad, ni mediciones. El reproductor de YouTube es de terceros y puede
   guardar datos en el equipo de quien mira: solo se carga si la persona lo permite; si no, se pregunta en el video.
   Los reels se ven con nuestra copia, que no guarda nada. Si a uno le falta la copia, se usa el reproductor de
   Instagram con la misma elección.
   La elección dura un año y se cambia en «Privacidad y cookies», al pie de la página. */
var CK={v:null,vis:false};
try{(function(m){if(m&&Date.now()-m[2]<31536e6)CK.v=m[1]})(/^(si|no)\.(\d+)$/.exec(localStorage.getItem('sacha-cookies')))}catch(e){}
function ckTer(){return CK.v==='si'||CK.vis}
function ckPinta(){var s=$('#ckSw');s.setAttribute('aria-checked',String(CK.v==='si'));$('#ckSt').textContent=CK.v==='si'?'Permitidos':'No permitidos'}
function ckPone(v){
  CK.v=v;CK.vis=false;try{localStorage.setItem('sacha-cookies',v+'.'+Date.now())}catch(e){}
  $('#ck').hidden=true;ckPinta();
  if(v==='no'&&YP.on)ytCover(YP.v);
  if(v==='si'&&$('#ytpV [data-ck-ver]'))ytCover(YP.v)}
/* la pregunta en el propio video, cuando la persona todavía no eligió o no quiso los reproductores */
function ckPide(red,que){return '<p>Este '+que+' se ve con el reproductor de '+red+', que puede guardar cookies en tu equipo.</p><button type="button" class="zbtn zbtn-light" data-ck-ver><span class="zbtn-t">Ver '+que+'</span><span class="zbtn-c">'+ico('i-play')+ico('i-play')+'</span></button>'}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-ck]');if(b){ckPone(b.getAttribute('data-ck'));return}
  if(e.target.closest('[data-ck-mas]')){openDr('ckDr');return}
  if(e.target.closest('#ckSw')){ckPone(CK.v==='si'?'no':'si');return}
  if(e.target.closest('[data-ck-ver]')){CK.vis=true;if(RV>=0)rvPlay(R.list[RV]);else ytPlay(YP.v)}});
ckPinta();
if(!CK.v&&!CT.panel)onPreDone(function(){setTimeout(function(){if(!CK.v)$('#ck').hidden=false},1400)});

/* créditos de las fotos de iNaturalist que usa la web: su licencia pide nombrar a cada autor */
$('#ckFotos').innerHTML='Fotografías de iNaturalist, adaptadas: '+['ocelote','mono','mono2','tamandua','zarigueya','iguana','lechuza','serpiente','perezoso','aves','cocodrilo','sapo','caiman','manglar','manglar2','pelicano2'].map(function(k){var p=PH[k];return '<a href="'+p.url+'" target="_blank" rel="noopener">'+esc(p.by)+'</a> ('+p.lic+')'}).join(', ')+' y <a href="https://www.inaturalist.org/observations/40709335" target="_blank" rel="noopener">Frank Dietze</a> (CC BY, pie de página).';

/* «Teléfono»: en el celular llama; en una computadora, que casi nunca puede llamar, copia el número */
document.addEventListener('click',function(e){var a=e.target.closest('[data-tel]');if(!a||!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;e.preventDefault();var n=a.getAttribute('data-tel');copy(n,'Número copiado: '+n)});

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
    var it=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#video',start:'top top',end:'+=95%',scrub:.6,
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
    de.classList.add('proc-on');$('#proceso').style.setProperty('--tramo',pcs.length*42+'vh');
    gsap.set(pcs.slice(1),{yPercent:101});
    var pt=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#proceso',start:'top top',end:'+='+(pcs.length*42)+'%',scrub:.6,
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

  /* ---- noticias: los periódicos se reparten desde la portada principal ---- */
  var pz=$$('#npA .np-i');
  gsap.set(pz,{autoAlpha:0,x:wide?-90:70,y:wide?46:0,rotation:function(i){return wide?(i%2?5:-4):3}});
  onView($('#npA'),function(){gsap.to(pz,{autoAlpha:1,x:0,y:0,rotation:0,duration:1,stagger:.08,ease:'power3.out',clearProps:'all'})});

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
/* ======================  LO QUE GUARDÓ EL EQUIPO DE SACHA  ======================
   Esta página no trae el editor: ni botones ni código. La intranet (panel/editor.js) se añade solo para el equipo:
   · en la web publicada, intranet.php la agrega después de comprobar el usuario y la contraseña;
   · en Claude, panel/intranet.js la carga solo si la cuenta puede editar la página. */
CT.aplica=function(c){CT.g=c||{};try{localStorage.setItem('sacha-contenido',JSON.stringify(CT.g))}catch(e){}SECS.forEach(function(k){CT.set(k,CT.g[k]||null)})};
CT.ya=new Promise(function(ok){
  if(CT.IA)claude.use('db').then(function(db){
    if(!db)return;CT.db=db;
    db.collection('sitio').onSnapshot(function(q){
      if(q.metadata.fromCache&&!CT.listo)return;var c={};q.docs.forEach(function(x){var v=x.data();if(SECS.indexOf(x.id)>=0&&v&&v.c)c[x.id]=JSON.parse(JSON.stringify(v.c))});
      CT.listo=true;
      if(CT.edita)CT.edita(c);else CT.aplica(c);ok()},function(){})
  }).catch(function(){});
  else if(/^http/.test(location.protocol))fetch('contenido.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return {}}).then(function(c){CT.listo=true;CT.aplica(c);ok()});
});
window.__sacha={R:R,gal:row1,pat:patLoop,CT:CT,SECS:SECS,ANIS:ANIS,RB:RB,YB:YB,$:$,$$:$$,esc:esc,ico:ico,med:med,ytId:ytId,igId:igId,ytUrl:ytUrl,ytImg:ytImg,ytHtml:ytHtml,rCard:rCard,ptCard:ptCard,fxHTML:fxHTML,prCard:prCard,prMedio:prMedio,prFecha:prFecha,spImg:spImg,spPic:spPic,paPic:paPic,setTab:setTab,go:go,toast:toast,copy:copy,onPreDone:onPreDone};
/*<claude>*/
if(CT.IA)(function(){   /* a quien puede editar el artifact se le ofrece ver también la intranet (panel/intranet.js) */
  function pide(){return /^#(panel|intranet)\b/.test(location.hash)}
  var ok=(async function(){
    var u=await claude.use('user'),p=u&&u.canEdit?await u.canEdit():null;
    window.__sacha.assets=await claude.use('assets');if(p===null||p===undefined)p=!!window.__sacha.assets;
    if(!p){if(pide())onPreDone(function(){toast('La intranet es solo para el equipo de Sacha')});return false}
    var s=document.createElement('script');s.textContent=await (await fetch('panel/intranet.js')).text();document.body.appendChild(s);await window.__sacha.intranet.listo;return true})().catch(function(){return false});
  function abre(){if(pide())ok.then(function(si){if(si)onPreDone(function(){window.__sacha.intranet.ir('intranet')})})}
  addEventListener('hashchange',abre);abre()})();
/*</claude>*/

document.documentElement.classList.add('ready');
})();

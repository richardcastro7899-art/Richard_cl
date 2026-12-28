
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


/* ======================  SACHA EN LAS NOTICIAS  ======================
   Portadas compuestas con notas reales: titular, medio y fecha son los publicados; cada una abre el artículo original.
   Solo llevan foto las que el medio acredita como cortesía de Proyecto Sacha. No se usan logotipos de los medios.
   m: medio · t: titular · d: entrada (se ve en la portada grande) · f: fecha · pag: la imagen es una página escaneada */
var MEDIOS={'expreso.ec':'Expreso','extra.ec':'Extra','eluniverso.com':'El Universo','elcomercio.com':'El Comercio','primicias.ec':'Primicias','vistazo.com':'Vistazo','eltelegrafo.com.ec':'El Telégrafo','ecuavisa.com':'Ecuavisa','teleamazonas.com':'Teleamazonas','mongabay.com':'Mongabay','gk.city':'GK','metroecuador.com.ec':'Metro','lahora.com.ec':'La Hora','elmercurio.com.ec':'El Mercurio','larepublica.ec':'La República','kchcomunicacion.com':'KCH FM','orato.world':'Orato'};
CT.def('prensa',{titulo:$('#prT').textContent,texto:$('#prP').textContent,lista:[
 {m:'Primicias',t:'‘Godzilla’, la pequeña iguana de Galápagos que deambulaba por las calles de Guayaquil',d:'Ciudadanos reportaron que no sería la primera iguana de Galápagos que han visto caminar por las calles de Guayaquil.',f:'2026-05-16',url:'https://www.primicias.ec/sociedad/iguana-galapagos-calle-guayaquil-delito-policia-ambiente-godzilla-122949/',foto:'assets/prensa/iguana.webp'},
 {m:'Expreso',t:'Proyecto Sacha trabaja por la biodiversidad del Ecuador: ¿Cómo lo hacen?',d:'La fundación ha ayudado a 4.000 animales silvestres. Capacitan a empresas para el cuidado de la fauna y el medio ambiente',f:'2025-01-09',url:'https://www.expreso.ec/buenavida/proyecto-sacha-biodiversidad-ecuador-227439.html',foto:'assets/prensa/comunidades.webp'},
 {m:'El Comercio',t:'Rescatan a un ocelote bebé en Guayas: llegó con neumonía y su pronóstico es reservado',d:'El tratamiento del ocelote supera los 120 dólares diarios y el Proyecto Sacha busca donaciones para cubrir los gastos.',f:'2026-10-29',url:'https://www.elcomercio.com/actualidad/ecuador/rescatan-a-un-ocelote-bebe-en-guayas-llego-con-neumonia-y-su-pronostico-es-reservado/'},
 {m:'Mongabay',t:'Leucemia y moquillo: las enfermedades de animales domésticos que acechan al ocelote en Ecuador',f:'2026-07-22',url:'https://es.mongabay.com/2026/07/leucemia-moquillo-enfermedades-animales-domesticos-acechan-ocelote-ecuador/'},
 {m:'El Universo',t:'Ocelote bebé y un mono aullador, encontrados con signos de desnutrición y lesiones',d:'Proyecto Sacha ha recibido 109 animales en lo que va del 2024, la mayoría afectados gravemente por actividades generadas por humanos.',f:'2024-01-27',url:'https://www.eluniverso.com/guayaquil/comunidad/fauna-ocelote-bebe-mono-aullador-proyecto-sacha-guayaquil-guayas-dos-mangas-nota/'},
 {m:'KCH FM',t:'Lluvias por El Niño triplican la llegada de animales silvestres a rehabilitación en Guayaquil',f:'2026-12-17',url:'https://kchcomunicacion.com/2026/12/17/lluvias-por-el-nino-triplican-la-llegada-de-animales-silvestres-a-rehabilitacion-en-guayaquil/'},
 {m:'Expreso',t:'Proyecto Sacha se apresta a inaugurar un centro de rehabilitación de fauna silvestre',d:'El complejo se ubica en un área aledaña a Bajada de Chanduy',f:'2023-01-13',url:'https://www.expreso.ec/buenavida/proyecto-sacha-apresta-inaugurar-centro-rehabilitacion-fauna-silvestre-147100.html',foto:'assets/prensa/refugio.webp'},
 {m:'Vistazo',t:'Sofía, la monita chorongo que sobrevivió a ser traficada y retenida como “mascota” en Guayaquil',f:'2024-05-22',url:'https://www.vistazo.com/sostenibilidad/sofia-la-monita-chorongo-que-sobrevivio-a-ser-traficada-y-retenida-como-mascota-en-guayaquil-ED7371363'},
 {m:'Vistazo',t:'Meg: la bebé ocelote en peligro por la quema de plantaciones y mascotización',f:'2024-03-12',url:'https://www.vistazo.com/sostenibilidad/meg-la-bebe-ocelote-en-peligro-por-la-quema-de-plantaciones-y-mascotizacion-CK6972334'},
 {m:'Primicias',t:'Sacha, el ocelote que inspiró un espacio para cuidar de la fauna silvestre',f:'2022-06-14',url:'https://www.primicias.ec/noticias/tecnologia/sacha-ocelote-espacio-cuidar-fauna-silvestre/'},
 {m:'Orato',t:'Veterinarian fights to give Ecuadorian wildlife a second chance through the Sacha Project',l:'en',f:'2022-05-19',url:'https://orato.world/2022/05/19/veterinarian-fights-to-give-ecuadorian-wildlife-a-second-chance-through-the-sacha-project'},
 {m:'El Universo',t:'Más de 700 animales silvestres, perjudicados por actividades humanas, fueron atendidos por Proyecto Sacha en Guayaquil',f:'2020-02-03',url:'https://www.eluniverso.com/noticias/2020/02/03/nota/7722975/fundacion-sacha-proyecto-direccion/'},
 {m:'El Telégrafo',t:'Proyecto Sacha ha salvado a más de 110 animales silvestres',f:'2018-11-02',url:'https://www.eltelegrafo.com.ec/noticias/sociedad/220/proyectosacha-rescate-animales-silvestres'}
]},renderPrensa);
function prMedio(u){var h=(/^https?:\/\/([^\/?#]+)/i.exec(u)||[])[1],k=h&&Object.keys(MEDIOS).filter(function(d){return h.toLowerCase()===d||h.toLowerCase().slice(-d.length-1)==='.'+d})[0];return k?MEDIOS[k]:''}
function prFecha(f){var p=f.split('-');return p.length<3?'':+p[2]+' de '+['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][p[1]-1]+' de '+p[0]}
function prCard(x,i,big){
  var f=prFecha(x.f),im=med(x.foto),pag=x.pag&&im,
    cab='<span class="np-m">'+esc(x.m)+'</span><span class="np-l"><time'+(f?' datetime="'+x.f+'"':'')+'>'+f+'</time><span>'+(pag?'Ver portada':'Leer'+ico('i-arrow-ur'))+'</span></span>',tit='<h3'+(x.l?' lang="'+x.l+'"':'')+'>'+esc(x.t)+'</h3>',
    cls='np-i'+(big?' is-big':'')+(pag?' is-pag':im?' has-ph':''),foto=im?'<img src="'+esc(im)+'" alt="" loading="lazy">':'';
  if(pag)return '<li class="'+cls+'"><button type="button" data-np="'+i+'" aria-haspopup="dialog">'+foto+'<span class="np-c">'+cab+tit+'</span></button></li>';
  return '<li class="'+cls+'"><a href="'+esc(x.url)+'" target="_blank" rel="noopener" data-np="'+i+'">'+cab+tit+(big&&x.d?'<p class="np-d">'+esc(x.d)+'</p>':'')+foto+'</a></li>'}
function prMas(si){var b=$('#prMas');$('#np').classList.toggle('is-todo',si);b.setAttribute('aria-expanded',String(si));$('.zbtn-t',b).textContent=si?'Ver menos':'Ver más noticias'}
function renderPrensa(){
  var c=CT.now.prensa,L=c.lista;CT.texto('#prT','#prP',c);$('#prensa').hidden=!L.length&&!CT.panel;
  $('#npA').innerHTML=L.slice(0,7).map(function(x,i){return prCard(x,i,!i)}).join('');
  $('#npB').innerHTML=L.slice(7).map(function(x,i){return prCard(x,i+7)}).join('');
  $('#prMas').hidden=L.length<8}
$('#prMas').addEventListener('click',function(){
  var si=!$('#np').classList.contains('is-todo');prMas(si);
  if(!si)go('prensa');else{var y=$('#npB').getBoundingClientRect().top+scrollY-hdrH()-20;if(window.__lenis)__lenis.scrollTo(y,{duration:1.1});else scrollTo({top:y,behavior:reduced?'auto':'smooth'})}
  if(si&&window.gsap&&!reduced)gsap.fromTo('#npB .np-i',{y:40,autoAlpha:0},{y:0,autoAlpha:1,duration:.6,stagger:.05,ease:'power3.out',clearProps:'all'});
  if(window.ScrollTrigger)ScrollTrigger.refresh()});

/* una portada escaneada se abre aquí mismo; al tocarla se amplía */
var prLast=null;
function prAbre(x){
  prLast=document.activeElement;var i=$('#npvI');i.src=med(x.foto);i.alt='Portada de '+x.m+': '+x.t;$('#npvT').textContent=x.t;$('#npvM').textContent=[x.m,prFecha(x.f)].filter(Boolean).join(', ');
  $('#npvA').hidden=!x.url;$('#npvA').href=x.url||'#';$('#npv').classList.remove('is-zoom');$('#npv').hidden=false;$('#npvB').scrollTop=0;document.body.classList.add('lock');$('#npvX').focus({preventScroll:true})}
function prCierra(){if($('#npv').hidden)return;$('#npv').hidden=true;$('#npvI').removeAttribute('src');document.body.classList.remove('lock');if(prLast)prLast.focus({preventScroll:true})}
document.addEventListener('click',function(e){
  var b=e.target.closest('button[data-np]');if(b){prAbre(CT.now.prensa.lista[+b.getAttribute('data-np')]);return}
  if(e.target.closest('#npvZ')){$('#npv').classList.toggle('is-zoom');return}
  if(e.target.closest('#npvX')||e.target.id==='npvB')prCierra()});
document.addEventListener('keydown',function(e){
  if($('#npv').hidden)return;if(e.key==='Escape')prCierra();
  if(e.key==='Tab'){var l=$$('#npv button,#npv a').filter(function(x){return !x.hidden}),i=l.indexOf(document.activeElement);e.preventDefault();l[(i+(e.shiftKey?-1:1)+l.length)%l.length].focus()}});
renderPrensa();

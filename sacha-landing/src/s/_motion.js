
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

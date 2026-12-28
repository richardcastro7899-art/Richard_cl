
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

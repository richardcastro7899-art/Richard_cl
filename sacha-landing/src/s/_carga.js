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

/* ======================  LO QUE GUARDÓ EL EQUIPO DE SACHA  ======================
   Esta página no trae el editor: ni botones ni código. El editor (panel/editor.js) se añade solo dentro del panel:
   · en la web publicada, panel.php lo agrega después de comprobar el usuario y la contraseña;
   · en Claude, al abrir el enlace con #panel, y solo si la cuenta puede editar la página. */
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
window.__sacha={R:R,gal:row1,pat:patLoop,CT:CT,SECS:SECS,ANIS:ANIS,RB:RB,YB:YB,$:$,$$:$$,esc:esc,ico:ico,med:med,ytId:ytId,igId:igId,ytUrl:ytUrl,ytImg:ytImg,spImg:spImg,spPic:spPic,paPic:paPic,setTab:setTab,go:go,toast:toast,onPreDone:onPreDone};
/*<claude>*/
if(CT.IA)(function(){var puesto=false;
  async function panel(){
    if(puesto||!/^#panel\b/.test(location.hash))return;puesto=true;
    try{
      var u=await claude.use('user'),as=await claude.use('assets');if(!as&&!(u&&u.canEdit&&await u.canEdit())){onPreDone(function(){toast('Este panel es solo para el equipo de Sacha')});return}
      window.__sacha.assets=as;var l=document.createElement('style'),s=document.createElement('script');
      l.textContent=await (await fetch('panel/editor.css')).text();s.textContent=await (await fetch('panel/editor.js')).text();document.head.appendChild(l);document.body.appendChild(s)
    }catch(e){puesto=false}}
  addEventListener('hashchange',panel);panel()})();
/*</claude>*/

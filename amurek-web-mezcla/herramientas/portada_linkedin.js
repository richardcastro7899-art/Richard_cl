const {chromium}=require('playwright');const fs=require('fs');
const S='/tmp/claude-0/s/271809030512/scratchpad/',W='/home/user/Richard_cl/amurek-web-mezcla/',D=W+'perfil/';
const f=n=>fs.readFileSync(W+'assets/fonts/'+n).toString('base64');const b64=p=>fs.readFileSync(p).toString('base64');
(async()=>{const b=await chromium.launch();const q=await b.newPage({viewport:{width:4200,height:700}});
const css=`@font-face{font-family:ID;src:url(data:font/woff2;base64,${f('interdisplay-600-latin.woff2')})}
@font-face{font-family:RM;src:url(data:font/woff2;base64,${f('robotomono-latin.woff2')})}
body{margin:0}.c{position:relative;width:4200px;height:700px;background:#0A0A0A;overflow:hidden}
.h{position:absolute;inset:0;background:url(data:image/png;base64,${b64(S+'li-humo.png')}) right center/cover;-webkit-mask-image:linear-gradient(90deg,transparent 0 58%,#000 84%)}
.t{position:absolute;left:1150px;top:50%;transform:translateY(-54%);color:#F5F5F3;font:600 112px/1 ID;letter-spacing:-.03em;white-space:nowrap}.t i{font-style:normal;color:#74EDC0}
.m{position:absolute;left:1154px;bottom:150px;font:400 32px RM;letter-spacing:.08em;color:rgba(245,245,243,.5)}`;
const V={sola:''};
for(const[n,x]of Object.entries(V)){await q.setContent(`<style>${css}</style><div class="c"><div class="h"></div><div class="t">Donde tu idea encuentra forma<i>.</i></div>${x}</div>`);await q.waitForTimeout(300);await q.screenshot({path:D+`amurek-portada-linkedin-${n}.png`});}
const I=Object.keys(V).map(n=>b64(D+`amurek-portada-linkedin-${n}.png`)),logo=b64(D+'amurek-perfil-final.png');
const v=await b.newPage({viewport:{width:1180,height:600}});
await v.setContent('<body style="margin:0;background:#F4F2EE;padding:24px">'+I.map(i=>`<div style="width:1128px;background:#fff;border-radius:8px;overflow:hidden;position:relative;height:250px;margin-bottom:20px"><img src="data:image/png;base64,${i}" style="width:1128px;display:block"><img src="data:image/png;base64,${logo}" style="position:absolute;left:24px;top:120px;width:120px;height:120px;border:4px solid #fff;border-radius:4px"></div>`).join('')+`<div style="display:flex;gap:16px">${I.map(i=>`<div style="width:390px;height:120px;overflow:hidden;border-radius:6px;position:relative"><img src="data:image/png;base64,${i}" style="height:120px;position:absolute;left:50%;transform:translateX(-50%)"></div>`).join('')}</div></body>`);
await v.screenshot({path:D+'vista-previa-linkedin.png',fullPage:true});await b.close();})();

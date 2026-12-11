const {chromium}=require('playwright');const fs=require('fs');
const S='/tmp/claude-0/s/271809030512/scratchpad/',W='/home/user/Richard_cl/amurek-web-mezcla/',D=W+'perfil/';
const f=n=>fs.readFileSync(W+'assets/fonts/'+n).toString('base64');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:3});
await p.addInitScript(()=>sessionStorage.setItem('amurek-portal','1'));
await p.goto('http://localhost:5320/');await p.waitForTimeout(6000);
await p.addStyleTag({content:'body *:not(.mz-humo):not(.mz-humo *){visibility:hidden!important} .mz-humo,.mz-humo *{visibility:visible!important}'});
await p.waitForTimeout(800);
await p.screenshot({path:S+'li-humo.png',clip:{x:0,y:246+200,width:1440,height:240}});
const q=await b.newPage({viewport:{width:4200,height:700}});
const humo=fs.readFileSync(S+'li-humo.png').toString('base64');
const html=`<style>
@font-face{font-family:ID;src:url(data:font/woff2;base64,${f('interdisplay-600-latin.woff2')})}
@font-face{font-family:RM;src:url(data:font/woff2;base64,${f('robotomono-latin.woff2')})}
body{margin:0}.c{position:relative;width:4200px;height:700px;background:#0A0A0A;overflow:hidden}
.h{position:absolute;inset:0;background:url(data:image/png;base64,${humo}) right center/cover;opacity:1;
-webkit-mask-image:linear-gradient(90deg,transparent 0 52%,#000 76%)}
.t{position:absolute;left:1150px;top:200px;color:#F5F5F3;font:600 156px/1 ID;letter-spacing:-.035em}
.t i{font-style:normal;color:#74EDC0}
.l{position:absolute;left:1154px;top:128px;font:400 44px RM;letter-spacing:.06em;text-transform:uppercase;color:rgba(245,245,243,.72);display:flex;align-items:center;gap:22px}
.l b{width:20px;height:20px;border-radius:50%;background:#74EDC0}
.s{position:absolute;left:1154px;top:556px;font:400 40px RM;letter-spacing:.06em;text-transform:uppercase;color:rgba(245,245,243,.6)}
.u{position:absolute;right:1150px;top:556px;font:400 40px RM;letter-spacing:.06em;color:#F5F5F3}
.r{position:absolute;left:1154px;width:1265px;top:524px;height:2px;background:rgba(245,245,243,.18)}
</style><div class="c"><div class="h"></div>
<div class="l"><b></b>Agencia creativa · Ecuador · <span style="text-transform:none;color:#F5F5F3">amurek.com</span></div>
<div class="t">Donde tu idea<br>encuentra forma<i>.</i></div>
<div class="r"></div>
<div class="s">Branding · Audiovisual · Redes · Marketing · Web</div>
</div>`;
fs.writeFileSync(S+'li.html',html);
await q.setContent(html);await q.waitForTimeout(500);
await q.screenshot({path:D+'amurek-portada-linkedin-empresa.png'});
// vista previa: simulación escritorio con logo y teléfono recortado
const img=fs.readFileSync(D+'amurek-portada-linkedin-empresa.png').toString('base64');
const logo=fs.readFileSync(D+'amurek-perfil-final.png').toString('base64');
const v=await b.newPage({viewport:{width:1180,height:560}});
await v.setContent(`<body style="margin:0;background:#F4F2EE;font:13px sans-serif;padding:24px">
<div style="width:1128px;background:#fff;border-radius:8px;overflow:hidden;position:relative;padding-bottom:70px">
<img src="data:image/png;base64,${img}" style="width:1128px;display:block">
<img src="data:image/png;base64,${logo}" style="position:absolute;left:24px;top:120px;width:120px;height:120px;border:4px solid #fff;border-radius:4px">
<div style="position:absolute;left:24px;top:250px;font:600 22px sans-serif">AMUREK</div></div>
<div style="margin-top:20px;display:flex;gap:16px;align-items:flex-start"><div style="width:390px;height:120px;overflow:hidden;border-radius:6px;position:relative"><img src="data:image/png;base64,${img}" style="height:120px;position:absolute;left:50%;transform:translateX(-50%)"></div><span>teléfono (recorte de los lados)</span></div></body>`);
await v.screenshot({path:D+'vista-previa-linkedin.png',fullPage:true});
await b.close();})();

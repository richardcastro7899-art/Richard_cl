const {chromium}=require('playwright');const fs=require('fs');
const S='/tmp/claude-0/s/271809030512/scratchpad/',D='/home/user/Richard_cl/amurek-web-mezcla/perfil/destacados/';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:3});
await p.addInitScript(()=>sessionStorage.setItem('amurek-portal','1'));
await p.goto('http://localhost:5320/');await p.waitForTimeout(6000);
await p.addStyleTag({content:'body *:not(.mz-humo):not(.mz-humo *){visibility:hidden!important} .mz-humo,.mz-humo *{visibility:visible!important}'});
await p.waitForTimeout(800);
const nombres=['branding','redes','audiovisual','marketing','web'];
const xs=[400,80,640,900,200];
for(let i=0;i<5;i++)await p.screenshot({path:S+`dh-${nombres[i]}.png`,clip:{x:xs[i],y:330,width:420,height:420}});
const q=await b.newPage({viewport:{width:1080,height:1920}});
for(const n of nombres){const glifo=fs.readFileSync(D+`amurek-destacado-${n}.png`).toString('base64'),h=fs.readFileSync(S+`dh-${n}.png`).toString('base64');
await q.setContent(`<body style="margin:0"><div style="position:relative;width:1080px;height:1920px;background:#0A0A0A">
<div style="position:absolute;left:0;top:420px;width:1080px;height:1080px;background:url(data:image/png;base64,${h}) center/cover"></div>
<div style="position:absolute;inset:0;background:rgba(10,10,10,.3)"></div>
<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#0A0A0A 0 330px,rgba(10,10,10,.85) 400px,rgba(10,10,10,0) 520px)"></div>
<div style="position:absolute;inset:0;background:url(data:image/png;base64,${glifo});mix-blend-mode:lighten"></div></div></body>`);
await q.screenshot({path:D+`textura/amurek-destacado-${n}.png`});}
const t={branding:'Branding',redes:'Redes',audiovisual:'Audiovisual',marketing:'Marketing',web:'Web'};
const fila=dir=>`<div style="display:flex;gap:18px;margin-bottom:14px">${nombres.map(n=>`<div style="text-align:center;width:72px"><div style="width:68px;height:68px;border-radius:50%;border:1.5px solid #3a3d44;padding:3px;box-sizing:border-box;margin:0 auto 6px"><div style="width:100%;height:100%;border-radius:50%;background:url(data:image/png;base64,${fs.readFileSync(D+dir+'amurek-destacado-'+n+'.png').toString('base64')}) center/cover"></div></div>${t[n]}</div>`).join('')}</div>`;
const v=await b.newPage({viewport:{width:460,height:260},deviceScaleFactor:2});
await v.setContent(`<body style="margin:0;background:#0C0F14;font:12px -apple-system,Helvetica,sans-serif;color:#F5F5F5;padding:22px 16px">${fila('')}${fila('textura/')}</body>`);
await v.screenshot({path:D+'vista-previa-comparacion.png'});await b.close();})();

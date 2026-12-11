const {chromium}=require('playwright');const fs=require('fs');
const D='/home/user/Richard_cl/amurek-web-mezcla/perfil/destacados/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.setContent('<body style="margin:0"><canvas id=c width=1080 height=1920></canvas></body>');
const nombres=['branding','redes','audiovisual','marketing','web'];
for(const n of nombres){
 const data=await p.evaluate((n)=>{const cv=document.getElementById('c'),c=cv.getContext('2d');
 const MENTA='#74EDC0',PAPEL='#F5F5F3';const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
 const G={
  branding:{b(c){c.lineWidth=.17;c.beginPath();c.arc(0,0,.74,0,6.2832);c.stroke();},a(c){c.beginPath();c.arc(0,0,.27,0,6.2832);c.fill();}},
  audiovisual:{b(c){c.lineWidth=.15;rr(c,-.9,-.6,1.8,1.2,.16);c.stroke();},a(c){c.beginPath();c.moveTo(-.2,-.32);c.lineTo(-.2,.32);c.lineTo(.34,0);c.closePath();c.fill();}},
  redes:{b(c){for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==2||j!==0){rr(c,-.86+i*.6,-.86+j*.6,.48,.48,.07);c.fill();}},a(c){rr(c,.34,-.86,.48,.48,.07);c.fill();}},
  marketing:{b(c){[[-.82,.5],[-.36,.82],[.1,1.16]].forEach(([x,h])=>{rr(c,x,.8-h,.34,h,.05);c.fill();});},a(c){rr(c,.56,-.8,.34,1.6,.05);c.fill();}},
  web:{b(c){c.lineWidth=.13;rr(c,-.92,-.7,1.84,1.4,.14);c.stroke();c.fillRect(-.92,-.7,1.84,.3);rr(c,-.66,-.12,.9,.13,.06);c.fill();rr(c,-.66,.16,.58,.13,.06);c.fill();},
       a(c){c.beginPath();[[.2,-.02],[.2,.56],[.34,.43],[.45,.66],[.54,.62],[.43,.39],[.62,.39]].forEach(([x,y],i)=>(i?c.lineTo(x,y):c.moveTo(x,y)));c.closePath();c.fill();}}};
 c.fillStyle='#0A0A0A';c.fillRect(0,0,1080,1920);
 const g=G[n];const d=(fn,col)=>{c.save();c.translate(540,960);c.scale(235,235);c.fillStyle=c.strokeStyle=col;fn(c);c.restore();};
 d(g.b,PAPEL);d(g.a,MENTA);return cv.toDataURL('image/png');},n);
 fs.writeFileSync(D+`amurek-destacado-${n}.png`,Buffer.from(data.split(',')[1],'base64'));}
const t={branding:'Branding',redes:'Redes',audiovisual:'Audiovisual',marketing:'Marketing',web:'Web'};
const v=await b.newPage({viewport:{width:460,height:170},deviceScaleFactor:2});
await v.setContent(`<body style="margin:0;background:#0C0F14;font:12px -apple-system,Helvetica,sans-serif;color:#F5F5F5;padding:22px 16px;display:flex;gap:18px">${nombres.map(n=>`<div style="text-align:center;width:72px"><div style="width:68px;height:68px;border-radius:50%;border:1.5px solid #3a3d44;padding:3px;box-sizing:border-box;margin:0 auto 6px"><div style="width:100%;height:100%;border-radius:50%;background:url(data:image/png;base64,${fs.readFileSync(D+'amurek-destacado-'+n+'.png').toString('base64')}) center/cover"></div></div>${t[n]}</div>`).join('')}</body>`);
await v.screenshot({path:D+'vista-previa-destacados.png'});await b.close();})();

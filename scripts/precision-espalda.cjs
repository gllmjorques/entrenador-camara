// Mide cuánto se equivoca la biometría de la espalda: dobla la columna del modelo 3D unos grados conocidos, lo «graba» con distintas
// cámaras, ropa y discos, pasa cada imagen por MediaPipe y por backCurve, y compara. No sustituye a probar con personas reales.
// Uso: node scripts/precision-espalda.cjs            (repo actual, unos 60 s, 4 procesos)
//      ROOT=/ruta/a/otra/version node scripts/precision-espalda.cjs   (comparar con otra versión)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { fork } = require('child_process');
const root = process.env.ROOT || path.join(__dirname, '..'), T = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.wasm': 'application/wasm' };
const SIM = String.raw`
import * as M from '/mani3d.js'; import * as E from '/exercises.js';
const T=M.THREE,V=T.Vector3; let D,surf,cam,ren,cvs,lm,bg,H; export const X=window.X={};
const NAT={}; // geometría original
export async function init(){
 for(const c of [...document.body.children])c.style.display='none';
 const c=document.createElement('canvas');c.style.cssText='width:64px;height:64px';document.body.append(c);
 D=X.D=new M.Demo3D(c);await D.ready;D.grid.visible=D.disc.visible=false;surf=D.surf;
 cvs=document.createElement('canvas');ren=new T.WebGLRenderer({canvas:cvs,antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(1);ren.setSize(720,1280,false);
 cam=new T.PerspectiveCamera(66,720/1280,.05,50);
 D.scene.traverse(o=>{if(o.isLight)o.intensity*=o.isHemisphereLight?1.2:.45;if(o.isLight)o.color.set('#fff')});
 surf.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
 const g=surf.geometry;{const a=g.attributes.position,f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[3*i]=a.getX(i);f[3*i+1]=a.getY(i);f[3*i+2]=a.getZ(i)}g.setAttribute('position',new T.BufferAttribute(f.slice(),3));X.pos0=f}
 g.computeBoundingBox();
 // línea media de la espalda en reposo
 const p=g.attributes.position,n=g.attributes.normal;X.mid=[];
 surf.updateMatrixWorld(true);
 const v=new V();X.rest=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);surf.applyBoneTransform(i,v);v.applyMatrix4(surf.matrixWorld);X.rest.push(v.clone())}
 const ys=X.rest.map(v=>v.y);X.H=Math.max(...ys)-Math.min(...ys);X.y0=Math.min(...ys);
 for(let i=0;i<p.count;i++){const f=D.vb[i].full;if(/Spine|Hips|Neck|Shoulder/.test(f)&&Math.abs(X.rest[i].x)<.02*X.H&&n.getZ(i)<0)X.mid.push(i)}
 const {FilesetResolver,PoseLandmarker}=await import('/mp/vision_bundle.mjs');const fs=await FilesetResolver.forVisionTasks(location.origin+'/mp/wasm');
 const buf=new Uint8Array(await (await fetch('/models/pose_landmarker_full.task')).arrayBuffer());
 X.mk=async mode=>PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:buf,delegate:'CPU'},runningMode:mode,numPoses:1,outputSegmentationMasks:true});
 lm=X.lm=await X.mk('IMAGE');E.setBodyScale(.288*178);
 
}
// ropa: 'n' ajustada, 'l' holgada (la tela cuelga y se separa de la espalda)
function dress(cloth){const g=surf.geometry,p=g.attributes.position,n=g.attributes.normal,col=g.attributes.color,c=new T.Color(),cm=X.H/178;
 // las posiciones de la malla pueden ir en otra escala: se mide
 X.gs??=(()=>{const a=new V(X.pos0[0],X.pos0[1],X.pos0[2]),b=new V(X.pos0[300],X.pos0[301],X.pos0[302]);return a.distanceTo(b)/X.rest[0].distanceTo(X.rest[100])})();
 for(let i=0;i<p.count;i++){const b=D.vb[i].b,h=(X.rest[i].y-X.y0)/X.H;let a=0;const tor=/Spine|Shoulder|Hips/.test(b)||(b==='Neck'&&h<.83);
  if(cloth&&tor&&h>.5){a=cloth*cm*X.gs*Math.sin(Math.PI*Math.min(1,Math.max(0,(h-.48)/.36)))}
  p.setXYZ(i,X.pos0[3*i]+n.getX(i)*a,X.pos0[3*i+1]+n.getY(i)*a,X.pos0[3*i+2]+n.getZ(i)*a);
  c.set(tor&&h>.53?'#7d2f33':(/Hips|UpLeg/.test(b)&&h>.3)?'#22252e':(h<.05?'#e8e8e8':'#c08a68'));if(b==='Head'&&h>.94)c.set('#2a1c14');col.setXYZ(i,c.r,c.g,c.b)}
 p.needsUpdate=col.needsUpdate=true}
export function pose(o){const {maniInner,EXERCISES}=window.__mini;const ex={...EXERCISES.find(e=>e.id===o.ex),ang:90};const out={};D.exId=null;dress(0);
 maniInner(ex,o.u,{ph:0,out});out.bad=[];D.painted=JSON.stringify([{p:[],s:[]},[]]);D.frame(out,{p:[],s:[]});
 const w=n=>D.B[n].getWorldPosition(new V()),lat=w('LeftUpLeg').sub(w('RightUpLeg')).normalize();
 // flexión de columna repartida (grados totales; + redondea, − arquea)
 if(o.bend)for(const [b,k] of [['Spine',o.lum??.34],['Spine1',.33],['Spine2',.33]]){D.rotWorld(D.B[b],new T.Quaternion().setFromAxisAngle(lat,o.bend*k*Math.PI/180));D.root.updateMatrixWorld(true)}
 // los brazos cuelgan: no giran con el tronco
 if(o.bend&&!o.rigid)for(const b of ['LeftArm','RightArm']){D.rotWorld(D.B[b],new T.Quaternion().setFromAxisAngle(lat,-o.bend*Math.PI/180));D.root.updateMatrixWorld(true)}
 if(o.bend&&D.bar&&!o.fixbar){/* la barra sigue a las manos */const h=w('LeftHand').add(w('RightHand')).multiplyScalar(.5);if(D.grip==null){D.bar.position.copy(h)}}
 dress(o.cloth||0);D.props.visible=!o.noprops;
 X.lat=w('LeftUpLeg').sub(w('RightUpLeg')).normalize();return out}
export function truth(){const w=n=>D.B[n].getWorldPosition(new V());const cm=178/X.H,sh=w('LeftArm').add(w('RightArm')).multiplyScalar(.5),hp=w('LeftUpLeg').add(w('RightUpLeg')).multiplyScalar(.5),lat=X.lat;
 const ax=hp.clone().sub(sh),L=ax.length();ax.normalize();const nb=new V().crossVectors(lat,ax).normalize(); // hacia la espalda
 const head=w('Head');const v=new V(),pts=[];
 surf.skeleton.update();const p=surf.geometry.attributes.position;
 for(const i of X.mid){v.set(X.pos0[3*i],X.pos0[3*i+1],X.pos0[3*i+2]);surf.applyBoneTransform(i,v);v.applyMatrix4(surf.matrixWorld);v.sub(sh);pts.push([v.dot(ax)/L,v.dot(nb)*cm])}
 const at=t=>{const near=pts.map(q=>[Math.abs(q[0]-t),q[1]]).filter(q=>q[0]<.05);return near.length?near.reduce((a,q)=>a+q[1]*(1.001-q[0]/.05),0)/near.reduce((a,q)=>a+1.001-q[0]/.05,0):null};
 const ts=Array.from({length:11},(_,i)=>.2+i*.07),y=ts.map(at),Lc=L*cm;const a=y[0],b=y[10],cl=Math.hypot(.7*Lc,b-a);
 const dev=y.map((q,i)=>q==null?null:(q-(a+(b-a)*i/10))*.7*Lc/cl);const d=dev.filter(q=>q!=null);
 return {round:Math.max(0,...d),arch:Math.max(0,...d.map(q=>-q)),dev,L:Lc}}
export function shoot(o){const cm=X.H/178,w=n=>D.B[n].getWorldPosition(new V());const c=new T.Box3().setFromPoints(Object.values(D.B).map(b=>b.getWorldPosition(new V()))).getCenter(new V());
 const d=(o.dist??230)*cm,yaw=((o.yaw||0)+90)*Math.PI/180,sd=o.side||1;const h=(o.h??95)*cm+(X.y0*0);
 cam.fov=o.fov??66;cam.updateProjectionMatrix();
 cam.position.set(c.x+sd*Math.sin(yaw)*d,h,c.z+Math.cos(yaw)*d);cam.lookAt(c.x,o.level?h:Math.max(c.y,h*.6),c.z);if(o.roll)cam.rotateZ(o.roll*Math.PI/180);
 ren.render(D.scene,cam);bg??=document.createElement('canvas');bg.width=720;bg.height=1280;const x=bg.getContext('2d',{willReadFrequently:true});
 const g=x.createLinearGradient(0,0,0,1280);g.addColorStop(0,'#8d9096');g.addColorStop(.62,'#a5a6a8');g.addColorStop(.63,'#4a4a4c');g.addColorStop(1,'#38383a');x.fillStyle=g;x.fillRect(0,0,720,1280);
 x.fillStyle='#6b7078';x.fillRect(60,250,130,420);x.fillStyle='#5b4a3c';x.fillRect(540,420,150,330);
 x.filter=o.blur?'blur('+o.blur+'px)':'none';x.drawImage(cvs,0,0);x.filter='none';if(o.dark){x.fillStyle='rgba(0,0,0,'+o.dark+')';x.fillRect(0,0,720,1280)}return bg}
export function proj(n){const v=D.B[n].getWorldPosition(new V()).project(cam);return{x:(v.x+1)*360,y:(1-v.y)*640,v:1}}
export function detect(l=lm,ts){const r=ts==null?l.detect(bg):l.detectForVideo(bg,ts);let P=null,mask=null;if(r.landmarks[0]){P=r.landmarks[0].map(p=>({x:p.x*720,y:p.y*1280,z:p.z*720,v:p.visibility??1}));const k=r.segmentationMasks?.[0];if(k)mask={w:k.width,h:k.height,d:k.getAsFloat32Array().slice()}}r.segmentationMasks?.forEach(k=>k.close());return{P,mask}}
Object.assign(X,{pose,truth,shoot,detect,proj,E,T});
// medida con silueta y articulaciones perfectas (sin MediaPipe): aísla el error de la fórmula
X.ideal=()=>{const vis=D.props.visible;D.props.visible=false;ren.render(D.scene,cam);const c=X.ic??=document.createElement('canvas');c.width=720;c.height=1280;const x=c.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,720,1280);x.drawImage(cvs,0,0);const d=x.getImageData(0,0,720,1280).data,m=new Float32Array(720*1280);for(let i=0;i<m.length;i++)m[i]=d[4*i+3]/255;D.props.visible=vis;
 const P=Array.from({length:33},()=>({x:0,y:0,z:0,v:1}));const S=(i,n)=>P[i]=proj(n);
 S(11,'LeftArm');S(12,'RightArm');S(13,'LeftForeArm');S(14,'RightForeArm');S(15,'LeftHand');S(16,'RightHand');S(23,'LeftUpLeg');S(24,'RightUpLeg');S(25,'LeftLeg');S(26,'RightLeg');S(27,'LeftFoot');S(28,'RightFoot');S(31,'LeftToe_End');S(32,'RightToe_End');S(7,'Head');S(8,'Head');
 const f=D.B.Head.getWorldPosition(new V()),lat=X.lat;const nb=new V().crossVectors(lat,D.B.HeadTop_End.getWorldPosition(new V()).sub(f).normalize());f.add(nb.multiplyScalar(.12));f.project(cam);P[0]={x:(f.x+1)*360,y:(1-f.y)*640,z:0,v:1};return{P,mask:{w:720,h:1280,d:m}}};
X.fmt=b=>b?(b.round>=b.arch?'+':'-')+Math.max(b.round,b.arch).toFixed(1)+(Math.min(b.round,b.arch)>.8?'~':''):'----';
`;
const EX = [['peso-muerto', 0], ['peso-muerto', .35], ['remo-barra', 0], ['goblet', .5], ['goblet', 1], ['zancada', 1], ['curl', 0]];
const CAM = [['buena colocación', {}], ['otro lado', { side: -1 }], ['girado 15°', { yaw: 15 }], ['girado −15°', { yaw: -15 }], ['girado 30°', { yaw: 30 }], ['girado −30°', { yaw: -30 }], ['a 3,5 m', { dist: 350 }], ['móvil bajo (40 cm)', { h: 40 }], ['móvil alto (150 cm)', { h: 150 }],
  ['ropa algo suelta', { cloth: 2 }], ['ropa holgada', { cloth: 5 }], ['oscuro y borroso', { blur: 3, dark: .45 }], ['discos', { props: 1 }], ['discos a 3,5 m', { props: 1, dist: 350 }]];
const BEND = [0, 15, 30, 45, 60], JOBS = EX.flatMap(e => CAM.flatMap(c => BEND.map(b => [...e, ...c, b])));
async function open() {
  const srv = http.createServer((q, s) => {
    const u = q.url.split('?')[0]; if (u === '/sim.js') { s.writeHead(200, { 'content-type': T['.js'] }); return s.end(SIM); }
    fs.readFile(path.join(root, u === '/' ? 'index.html' : u), (e, b) => {
      if (e) { s.writeHead(404); return s.end(); }
      if (u === '/app.js') b = b + '\n;window.__mini={maniInner,EXERCISES};';
      if (u === '/mani3d.js') b = String(b).replace('const grid = ', 'const grid = this.grid = ').replace('const disc = ', 'const disc = this.disc = ') + '\nexport { THREE };';
      s.writeHead(200, { 'content-type': T[path.extname(u)] || (u === '/' ? T['.html'] : 'application/octet-stream') }); s.end(b);
    });
  }).listen(0);
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await br.newPage({ viewport: { width: 720, height: 1280 } });
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__mini, null, { timeout: 60000 });
  await p.evaluate(async () => (await import('/sim.js')).init());
  return { p, close: async () => { await br.close(); srv.close(); } };
}
async function worker(k, n) {
  const { p, close } = await open();
  const r = await p.evaluate(jobs => {
    const N = {}, E = X.E, neutral = cloth => N[cloth || 0] ??= (() => { X.pose({ ex: 'curl', u: 0, cloth, noprops: 1 }); X.shoot({}); const d = X.detect(), b = E.backCurve(d.P, d.mask, 720, 1280); return b?.curv ?? -3.5; })();
    return jobs.map(([ex, u, cam, c, bend]) => {
      const n0 = E.backVsNeutral ? neutral(c.cloth) : 0; X.pose({ ex, u, bend, noprops: !c.props, cloth: c.cloth }); X.shoot(c);
      const d = X.detect(); let b = d.P && E.backCurve(d.P, d.mask, 720, 1280); const tilt = window.__mini.EXERCISES.find(e => e.id === ex).backTilt;
      if (b && E.backVsNeutral) b = b.tilt < (tilt || 0) ? null : E.backVsNeutral(b, n0);
      return { ex, cam, bend, v: b ? b.round : null, a: b ? b.arch : null };
    });
  }, JOBS.filter((_, i) => i % n === k));
  await close(); process.send(r, () => process.exit());
}
if (process.argv[2] === 'w') worker(+process.argv[3], +process.argv[4]);
else (async () => {
  const n = 4, r = (await Promise.all(Array.from({ length: n }, (_, k) => new Promise(ok => fork(__filename, ['w', k, n]).on('message', ok))))).flat();
  const AL = +(process.env.AVISO || 3.75), pct = (a, b) => b.length ? `${Math.round(100 * a.length / b.length)} %` : '–';
  const row = (name, q) => { const m = q.filter(x => x.v != null), ok = m.filter(x => x.bend <= 15), mal = m.filter(x => x.bend >= 45), md = b => { const v = m.filter(x => x.bend === b).map(x => x.v).sort((a, b) => a - b); return v.length ? v[v.length >> 1].toFixed(1) : '–'; };
    console.log(name.padEnd(22), 'medido', pct(m, q).padStart(5), '| cm a', BEND.map(b => `${b}°: ${md(b)}`).join('  '), '| falsa alarma (0-15°)', pct(ok.filter(x => x.v > AL), ok).padStart(5), '| avisa a 30°', pct(m.filter(x => x.bend === 30 && x.v > AL), m.filter(x => x.bend === 30)).padStart(5), '| avisa a 45-60°', pct(mal.filter(x => x.v > AL), mal).padStart(5), '| neutra dada por arqueada', pct(m.filter(x => !x.bend && x.a > 5), m.filter(x => !x.bend))); };
  row('TODO', r); for (const [c] of CAM) row(c, r.filter(x => x.cam === c)); for (const e of new Set(EX.map(x => x[0]))) row(e, r.filter(x => x.ex === e));
})();

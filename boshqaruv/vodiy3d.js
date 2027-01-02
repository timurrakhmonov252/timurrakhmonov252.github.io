/* Оқдарё манзараси, 3D: 20 та ОП, дарё, фасллар. Жойлашуви схема, ҳақиқий харита эмас.
   Vodiy3D(el,{bos,tanla}) -> {yangi(l,op,kalit), pauza(x), kirish(), fasl(x)}; l = [{i,b,j,o,x,gps}] (vodiy.js билан бир хил).
   WebGL ёки three.module.min.js бўлмаса, ўзи эски vodiy.js (SVG) га ўтади. ?fasl=qish|bahor|yoz|kuz , ?tun=1|0 */
(()=>{
const FASL=()=>{const m=new Date().getMonth();return m==11||m<2?'qish':m<5?'bahor':m<8?'yoz':'kuz'};
window.Vodiy3D=(el,o={})=>{
  let impl=null;const oxir={};
  const api={yangi(...a){oxir.y=a;impl&&impl.yangi(...a)},pauza(x){oxir.p=x;impl&&impl.pauza(x)},kirish(){oxir.k=1;impl&&impl.kirish()},fasl(x){impl&&impl.fasl&&impl.fasl(x)},xodim(...a){oxir.x=a;impl&&impl.xodim&&impl.xodim(...a)}};
  const zaxira=()=>{el.innerHTML='';impl=window.Vodiy?window.Vodiy(el,{bos:o.bos}):null;if(!impl)return;if(oxir.y)impl.yangi(...oxir.y);if(oxir.k)impl.kirish();impl.pauza(!!oxir.p)};
  (async()=>{try{
    const gl=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();
    if(!gl)throw new Error('webgl yo‘q');
    const T=await import('./three.module.min.js?v=1');
    impl=qur(T,el,o);
    if(oxir.y)impl.yangi(...oxir.y);if(oxir.x&&impl.xodim)impl.xodim(...oxir.x);if(oxir.k)impl.kirish();if(oxir.p!=null)impl.pauza(oxir.p);
  }catch(e){console.warn('3D ишламади, эски кўриниш:',e);zaxira()}})();
  return api};

/* ---- фасллар палитраси ---- */
const PAL={
qish:{sky:['#8fb4d8','#cfe0ee','#f3f7fb'],fog:0xe6eef5,fr:[230,560],hemi:[0xeaf3ff,0xa9bccb,1.5],sun:[0xfff2e0,2.6,[-55,60,45]],exp:1.05,
 g:['#e9f2fa','#dfeaf5','#f1f7fc','#d6e4f1','#e6f0f8','#cfdfee'],str:.0,water:['#3d6f96','#7ab0d2'],wsp:.01,bank:0xdfe8f0,road:0xb9c6d4,wall:0x9c6a38,roof:0xf4f8fc,hroof:0xb7c6d6,house:[0xf3dcc0,0xead0b0,0xf6e6d2],
 con:[0x2f6a4c,0x3a7a56,0x24593f],dec:[0x4a3a2e,0x5a4634],win:'#ffb23c',wem:.6,snow:1},
bahor:{sky:['#4aa3e8','#a9d8f5','#f4f9ee'],fog:0xdcecf4,fr:[240,620],hemi:[0xdff0ff,0x7fae5a,1.25],sun:[0xfff1d6,3.4,[-60,85,45]],exp:1.05,
 g:['#5fbf4a','#7ccf55','#a6d85e','#4fae48','#c9e06a','#f2c94c','#8ccf6a'],str:.16,water:['#2bb5d8','#6fdcf0'],wsp:.03,bank:0xe9dfb8,road:0xe8ddc0,wall:0xffffff,roof:0xd9542f,hroof:0xc8452a,house:[0xfff6e0,0xffe7c2,0xffffff],
 con:[0x2f8a4a,0x3f9a55],dec:[0x3faa4a,0x6bcf5a,0xf3a6c8,0xf8c4dc,0xffffff],win:'#6aa9d9',wem:0},
yoz:{sky:['#2f8fe6','#8ccaf5','#eaf5f8'],fog:0xd6e9f2,fr:[260,660],hemi:[0xdff0ff,0x8fa85a,1.2],sun:[0xfff0cf,3.8,[-50,90,40]],exp:1.05,
 g:['#7fbf4a','#8fc94f','#d9c24a','#e6cf55','#6fae45','#c8b840','#a0cc55'],str:.16,water:['#1fa3cf','#68d3ea'],wsp:.035,bank:0xe6d9a8,road:0xe8dcc0,wall:0xfffaf0,roof:0x2a7fb8,hroof:0xb4452b,house:[0xfff1d0,0xffe4b8,0xffffff],
 con:[0x2e7a3c,0x3a8c46],dec:[0x3f9a3f,0x58b24a,0x2f8a45,0x6cc04f],win:'#5fa0d0',wem:0},
kuz:{sky:['#7d9bb8','#d8c9b0','#f2e3c8'],fog:0xe0cfae,fr:[200,520],hemi:[0xffe8c8,0x8a6a40,1.25],sun:[0xffc98a,3.2,[-70,48,50]],exp:1.05,
 g:['#b9803a','#c89040','#a8843a','#8f9a45','#c67a30','#b59a48'],str:.18,water:['#3f8fa8','#7fc0cf'],wsp:.025,bank:0xcdb98a,road:0xd9c9a6,wall:0xfff1dc,roof:0x8a3f2a,hroof:0x7a3524,house:[0xf3e0bf,0xeacfa6,0xf7ebd6],
 con:[0x2f6b3e,0x3a7a48],dec:[0xd9731c,0xc8461f,0xe6a82a,0xb8541e,0x9a3a1c],win:'#f0b04a',wem:.25}
};
const TUN={sky:['#0a1230','#24387a','#5a6fb0'],fog:0x2a3a78,hemi:[0x8fa4ee,0x3a5a66,1.5],sun:[0xb4c6ff,1.7,[-50,90,30]],exp:1.0,wem:1.7};

function qur(T,el,o){
const bos=o.bos,TEST=!!window.V3TEST,Q=new URLSearchParams(location.search);
let fasl=PAL[Q.get('fasl')]?Q.get('fasl'):FASL();
let tun=Q.has('tun')?Q.get('tun')=='1':(()=>{const h=new Date().getHours();return h>=19||h<6})();
const FN='"Golos Text","Segoe UI",Arial,sans-serif';
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:TEST});
R.toneMapping=T.ACESFilmicToneMapping;R.outputColorSpace=T.SRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const cv=R.domElement;cv.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:0;cursor:grab';
cv.setAttribute('role','group');cv.setAttribute('aria-label','20 та ОП манзараси');el.innerHTML='';el.appendChild(cv);
const S=new T.Scene(),cam=new T.PerspectiveCamera(28,1,1,900);
const hemi=new T.HemisphereLight(0xffffff,0x888888,1),sun=new T.DirectionalLight(0xffffff,3);
sun.castShadow=true;{const c=sun.shadow.camera;c.left=-100;c.right=100;c.top=80;c.bottom=-80;c.near=1;c.far=520}sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
S.add(hemi,sun);let world=new T.Group();S.add(world);
const U={t:{value:0}};
let tor=el.clientWidth>0&&el.clientWidth<600;let pr=Math.min(devicePixelRatio||1,tor?2:1.5),sm=tor?1024:2048;
/* кучсиз телефон (хотираси 3 ГБ гача): бошиданоқ енгил режим */
if(tor&&navigator.deviceMemory&&navigator.deviceMemory<=3){pr=Math.min(pr,1.25);R.shadowMap.enabled=false}const setQ=()=>{R.setPixelRatio(pr);sun.shadow.mapSize.set(sm,sm);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}};

/* ---- ёрдамчилар ---- */
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0];
let fx=1;const fr=(a,b)=>a+(b-a)*Math.random();
const ctex=(w,h,f,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const rrect=(k,x,y,w,h,r)=>{k.beginPath();k.roundRect?k.roundRect(x,y,w,h,r):k.rect(x,y,w,h)};
const rz=x=>3.5*Math.sin(x/15)+1;
const ease=t=>{t=Math.max(0,Math.min(1,t));const c=1.70158+1;return 1+c*Math.pow(t-1,3)+1.70158*Math.pow(t-1,2)};
const mergeG=parts=>{const P=[],N=[],C=[];parts.forEach(({g,c})=>{const n=g.index?g.toNonIndexed():g,p=n.attributes.position.array,nr=n.attributes.normal.array;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(nr[i])}for(let i=0;i<p.length/3;i++)C.push(c[0],c[1],c[2])});
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(C,3));return G};
const sway=m=>{m.onBeforeCompile=s=>{s.uniforms.uT=U.t;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat hh=max(position.y,0.);vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(uT*1.3+ip.x*.3+ip.z*.2)*.05*hh;transformed.z+=cos(uT*1.1+ip.z*.3)*.035*hh;')}};

/* ---- ҳолат ---- */
const D=new Array(21).fill(null);let oldB={},selOp=0,hov=0,kal=null;
const OP=[];const anim={smoke:[],clouds:[],birds:[],fly:[],part:null,walk:[],pop:[]};
let hit=[],badges=[],roofM=[],clin=[],ring=null,P=PAL.bahor;
let introT=-1,time=0,staffG=null,hidG=null,staffD=[],staffK=null;const ctrT=new T.Vector3(-1,0,2),FIG=[];
/* телефон (tor): белгилар катта, ОП ичида 2 та хона ёнма-ён, бир бармоқ суради, икки бармоқ катталаштиради */
const LIFT=9;let ich=null;const BW=()=>tor?19:11,BH=()=>tor?7.4:4.3;

/* ---- камера ---- */
const cam0={az:0,el:46,zm:1},cm={...cam0},ct={...cam0};let lastAct=-99,W=1,H=1,ctr=new T.Vector3(-1,0,2),D0=160,HF=.5;
const fit=()=>{const vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*cam.aspect);HF=hf;D0=Math.max((tor?54:62)/Math.tan(hf/2),(tor?52:46)/Math.tan(vf/2))*(tor?1.02:1.08)};
const camSet=()=>{const a=cm.az*Math.PI/180,e=cm.el*Math.PI/180,d=D0*cm.zm;cam.position.set(ctr.x+Math.sin(a)*Math.cos(e)*d,ctr.y+Math.sin(e)*d,ctr.z+Math.cos(a)*Math.cos(e)*d);cam.lookAt(ctr)};
const resize=()=>{W=Math.max(2,el.clientWidth);H=Math.max(2,el.clientHeight);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();const e=D0,t0=tor;tor=W<600;cam0.el=tor?58:46;fit();if(t0!=tor&&badges.length){badges.forEach(b=>b.s.scale.set(BW(),BH(),1));if(selOp)buildStaff();fly()}else if(selOp&&D0){ct.zm*=e/D0;cm.zm*=e/D0}camSet()};

/* ---- саҳна ---- */
const clear=()=>{world.traverse(n=>{if(n.geometry)n.geometry.dispose();const m=n.material;(Array.isArray(m)?m:m?[m]:[]).forEach(x=>{x.map&&x.map.dispose();x.dispose()})});S.remove(world);world=new T.Group();S.add(world);
  anim.smoke=[];anim.clouds=[];anim.birds=[];anim.fly=[];anim.part=null;anim.walk=[];anim.pop=[];hit=[];badges=[];roofM=[];clin=[];OP.length=0;sd=11};
const apply=()=>{const p={...PAL[fasl]};if(tun)Object.assign(p,TUN,{g:p.g.map(c=>c),wem:Math.max(TUN.wem,p.wem||0)});P=p;
  const c=document.createElement('canvas');c.width=4;c.height=256;const k=c.getContext('2d'),g=k.createLinearGradient(0,0,0,256);g.addColorStop(0,p.sky[0]);g.addColorStop(.55,p.sky[1]);g.addColorStop(1,p.sky[2]);k.fillStyle=g;k.fillRect(0,0,4,256);
  const st=new T.CanvasTexture(c);st.colorSpace=T.SRGBColorSpace;S.background=st;S.fog=new T.Fog(p.fog,p.fr?p.fr[0]+60:280,p.fr?p.fr[1]+160:760);
  hemi.color.setHex(p.hemi[0]);hemi.groundColor.setHex(p.hemi[1]);hemi.intensity=p.hemi[2];sun.color.setHex(p.sun[0]);sun.intensity=p.sun[1];sun.position.set(p.sun[2][0]*1.8,p.sun[2][1]*1.8,p.sun[2][2]*1.8);R.toneMappingExposure=p.exp};

const build=()=>{
  clear();apply();const w=world;const M=(c,x={})=>new T.MeshStandardMaterial({color:c,roughness:.85,metalness:0,...x});
  const box=(bw,bh,bd,m,x,y,z,g)=>{const b=new T.Mesh(new T.BoxGeometry(bw,bh,bd),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;(g||w).add(b);return b};
  /* далалар */
  const tm=P.g.map(c=>{const t=ctex(128,128,(x,ww,hh)=>{x.fillStyle=c;x.fillRect(0,0,ww,hh);if(P.str){x.globalAlpha=P.str;x.fillStyle='#000';for(let k=0;k<hh;k+=8)x.fillRect(0,k,ww,3);x.globalAlpha=P.str*.5;for(let k=0;k<300;k++){x.fillStyle=Math.random()>.5?'#fff':'#000';x.fillRect(Math.random()*ww,Math.random()*hh,2,2)}}});t.repeat.set(3.6,3.6);return new T.MeshStandardMaterial({map:t,roughness:1})});
  for(let i=-9;i<9;i++)for(let j=-6;j<6;j++){const ww=22+rr(-3,3),dd=22+rr(-3,3),m=pick(tm),p=new T.Mesh(new T.BoxGeometry(ww,.5,dd),m);p.position.set(i*21.5+rr(-1,1)-1,-.32+rr(-.02,.02),j*21.5+rr(-1,1));p.rotation.y=rr(-.05,.05);p.receiveShadow=true;w.add(p)}
  /* дарё */
  const n=140,pos=[],idx=[],uv=[];for(let i=0;i<=n;i++){const x=-130+260*i/n,z=rz(x);pos.push(x,0,z-4.2,x,0,z+4.2);uv.push(i/n*20,0,i/n*20,1);if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));gg.setIndex(idx);gg.computeVertexNormals();
  const wt=ctex(256,64,(x,ww,hh)=>{const g=x.createLinearGradient(0,0,0,hh);g.addColorStop(0,P.water[0]);g.addColorStop(.5,P.water[1]);g.addColorStop(1,P.water[0]);x.fillStyle=g;x.fillRect(0,0,ww,hh);x.strokeStyle='#ffffff99';x.lineWidth=2;for(let k=0;k<14;k++){x.beginPath();const y=Math.random()*hh,x0=Math.random()*ww;x.moveTo(x0,y);x.bezierCurveTo(x0+10,y-4,x0+22,y+4,x0+34,y);x.stroke()}});
  const wa=new T.Mesh(gg,new T.MeshStandardMaterial({map:wt,roughness:.12,metalness:.15,side:T.DoubleSide}));wa.position.y=.02;wa.receiveShadow=true;w.add(wa);anim.water=wt;
  for(const s of[-1,1]){const p2=[],i2=[];for(let i=0;i<=n;i++){const x=-130+260*i/n,z=rz(x);p2.push(x,0,z+s*4.2,x,0,z+s*6.2);if(i<n){const a=i*2;i2.push(a,a+1,a+2,a+1,a+3,a+2)}}const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(p2,3));g2.setIndex(i2);g2.computeVertexNormals();const bm=M(P.bank,{side:T.DoubleSide}),mm=new T.Mesh(g2,bm);mm.position.y=.03;mm.receiveShadow=true;w.add(mm)}
  /* йўллар ва кўприклар */
  const RX=[8.1,27.1],road=M(P.road);
  RX.forEach(x=>{box(3.2,.12,180,road,x,.06,0);const bz=rz(x);box(4.6,.5,11,M(0xa68863),x,.3,bz);[-1,1].forEach(s=>box(.35,1,11,M(0x8d7350),x+s*2.1,.9,bz))});
  /* бино */
  const winT=ctex(256,64,(x,ww,hh)=>{x.fillStyle=tun?'#3a4466':fasl=='qish'?'#'+P.wall.toString(16).padStart(6,'0'):'#f4f6f7';x.fillRect(0,0,ww,hh);for(let i=0;i<6;i++){x.fillStyle=tun?'#ffd36a':P.win;x.fillRect(12+i*40,12,24,30);if(!tun){x.fillStyle='#ffffff55';x.fillRect(12+i*40,12,10,30)}}});
  const wall=M(P.wall),winM=M(0xffffff,{map:winT,roughness:.6,emissive:0xffffff,emissiveMap:winT,emissiveIntensity:P.wem||0});
  const mats=[wall,wall,wall,wall,winM,winM],gMain=new T.BoxGeometry(11,4.2,5.6),gWing=new T.BoxGeometry(4,3.2,4.6);
  const roofG=(ww,dd,hh)=>{const sh=new T.Shape();sh.moveTo(-dd/2-.5,0);sh.lineTo(dd/2+.5,0);sh.lineTo(0,hh);sh.closePath();return new T.ExtrudeGeometry(sh,{depth:ww+1,bevelEnabled:false})};
  const rg1=roofG(11,5.6,1.8),rg2=roofG(4,4.6,1.5),wht=M(0xffffff),red=M(0xc23b32),navy=M(0x17395a),fenc=M(0xd9d4c4),stp=M(0xcfcfcf),lamp=new T.MeshBasicMaterial({color:0xffd36a}),chim=M(0x8a6a58);
  const CX=[-38,-19,0,19,38],CZ=[-31,-15,15,31];
  for(let i=0;i<20;i++){
    const xx=CX[i%5],zz=CZ[i/5|0]+rr(-1.5,1.5),rot=rr(-.06,.06),g=new T.Group();g.position.set(xx,0,zz);g.rotation.y=rot;w.add(g);
    const roof=M(P.roof);roofM.push(roof);
    const m1=new T.Mesh(gMain,mats);m1.position.y=2.1;m1.castShadow=m1.receiveShadow=true;g.add(m1);
    const m2=new T.Mesh(gWing,mats);m2.position.set(-6.2,1.6,.6);m2.castShadow=m2.receiveShadow=true;g.add(m2);
    const r1=new T.Mesh(rg1,roof);r1.rotation.y=Math.PI/2;r1.position.set(-6,4.2,0);r1.castShadow=r1.receiveShadow=true;g.add(r1);
    const r2=new T.Mesh(rg2,roof);r2.rotation.y=Math.PI/2;r2.position.set(-8.7,3.2,.6);r2.castShadow=r2.receiveShadow=true;g.add(r2);
    box(3.2,.25,2.4,wht,0,3.4,3.9,g);box(.25,3.4,.25,wall,-1.4,1.7,4.8,g);box(.25,3.4,.25,wall,1.4,1.7,4.8,g);box(1.4,2.3,.15,navy,0,1.15,2.85,g);
    box(2.2,2.2,.3,wht,0,5.6,2.4,g);box(1.4,.42,.34,red,0,5.6,2.4,g);box(.42,1.4,.34,red,0,5.6,2.4,g);box(3.6,.15,1.4,stp,0,.08,3.6,g);
    for(let k=-9;k<=9;k++)box(.12,.9,.12,fenc,k*.9,.45,6.4,g);box(18,.1,.1,fenc,0,.8,6.4,g);
    box(.7,1.6,.7,chim,-6.9,4.6,.2,g);anim.smoke.push({x:xx-6.9,z:zz+.2,y:5.4,s:[]});
    if(tun)for(const s of[-1,1]){box(.12,2.6,.12,fenc,s*8.6,1.3,7.2,g);const l=new T.Mesh(new T.SphereGeometry(.38,8,8),lamp);l.position.set(s*8.6,2.8,7.2);g.add(l)}
    const hb=new T.Mesh(new T.BoxGeometry(22,13,17),new T.MeshBasicMaterial({visible:false}));hb.position.set(xx-2,6,zz+1);hb.userData.op=i+1;w.add(hb);hit.push(hb);
    OP.push({i:i+1,x:xx,z:zz,houses:[],g});clin.push(g);
  }
  /* уйлар ва йўлаклар */
  const hg=[new T.BoxGeometry(2.6,1.7,2.2)],sh2=new T.Shape();sh2.moveTo(-1.5,0);sh2.lineTo(1.5,0);sh2.lineTo(0,1.2);sh2.closePath();const hrg=new T.ExtrudeGeometry(sh2,{depth:2.5,bevelEnabled:false}),hr=M(P.hroof),dots=[];
  OP.forEach(op=>{for(let h=0;h<3;h++){const hx=op.x+rr(8,14)*(rnd()>.5?1:-1),hz=op.z+rr(-6,9);if(Math.abs(hz-rz(hx))<8||RX.some(x=>Math.abs(hx-x)<3.5))continue;
    const g=new T.Group();g.position.set(hx,0,hz);g.rotation.y=rr(-.5,.5);w.add(g);box(2.6,1.7,2.2,M(pick(P.house)),0,.85,0,g);const m=new T.Mesh(hrg,hr);m.rotation.y=Math.PI/2;m.position.set(-1.25,1.7,0);m.castShadow=true;g.add(m);box(.5,.9,.1,M(0x6b4a2e),0,.45,1.12,g);box(.55,.5,.1,tun?new T.MeshBasicMaterial({color:0xffd36a}):M(0x7fa8c6),.85,1,1.12,g);
    op.houses.push([hx,hz]);for(let s=1;s<8;s++){const t=s/8;dots.push([op.x+(hx-op.x)*t,op.z+7+(hz+1.4-op.z-7)*t])}}});
  const di=new T.InstancedMesh(new T.SphereGeometry(.16,6,6),M(0xffffff),dots.length),mx=new T.Matrix4();dots.forEach((d,i)=>{mx.makeTranslation(d[0],.2,d[1]);di.setMatrixAt(i,mx)});w.add(di);
  /* дарахтлар: 3 тури, ҳаммаси InstancedMesh */
  const br=[.36,.22,.13],cl=(h,c=[1,1,1])=>c;
  const trunk=(h,r=.2)=>{const g=new T.CylinderGeometry(r*.75,r,h,6);g.translate(0,h/2,0);return{g,c:[.42,.29,.18]}};
  const conif=mergeG([trunk(1.6),...[0,1,2].map(i=>{const g=new T.ConeGeometry(1.5-i*.35,2.2,9);g.translate(0,2.2+i*1.2,0);return{g,c:[1,1,1]}})]);
  const bl=[[0,2.6,0],[.6,3.2,.3],[-.6,3.0,-.4],[.1,3.7,-.1]],decid=mergeG([trunk(1.7),...bl.map((p,i)=>{const g=new T.IcosahedronGeometry(1.4-i*.1,1);g.translate(...p);return{g,c:[1,1,1]}})]);
  const bare=mergeG([trunk(2.9,.17),...[[.5,0,2],[.6,2,2.4],[.55,4,2.2],[.5,1,3],[.45,3,3.2]].map(([len,ry,y])=>{const g=new T.CylinderGeometry(.05,.1,1.7,5);g.translate(0,.85,0);g.rotateZ(.7);g.rotateY(ry*1.4);g.translate(0,y,0);return{g,c:[.42,.29,.18]}})]);
  const caps=mergeG([0,1,2].map(i=>{const g=new T.ConeGeometry(1.2-i*.3,.9,9);g.translate(0,2.7+i*1.2,0);return{g,c:[1,1,1]}}));
  const T1=[],T2=[];const avoid=(x,z)=>RX.some(r=>Math.abs(x-r)<3)||Math.abs(z-rz(x))<8||OP.some(o=>Math.abs(x-o.x)<9&&z>o.z-5&&z<o.z+8);
  OP.forEach(op=>{for(let t=0;t<7;t++){const x=op.x+rr(-15,15),z=op.z+rr(-9,10),k=rnd()>.45;if(!avoid(x,z))(k?T1:T2).push([x,z,rr(.8,1.3),rnd()*6.28,rnd()])}});
  for(let x=-110;x<118;x+=6)for(const s of[-1,1]){const z=rz(x)+s*rr(8,11);if(RX.some(r=>Math.abs(x-r)<4)||rnd()>.55)continue;(rnd()>.5?T1:T2).push([x+rr(-2,2),z,rr(.8,1.2),rnd()*6.28,rnd()])}
  for(let k=0;k<60;k++){const x=rr(-95,95),z=rr(-70,70);if(!avoid(x,z)&&Math.abs(z)>12)(rnd()>.5?T1:T2).push([x,z,rr(.8,1.3),rnd()*6.28,rnd()])}
  const mk=(geo,list,cols)=>{if(!list.length)return;const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});sway(m);const im=new T.InstancedMesh(geo,m,list.length),q=new T.Matrix4(),e=new T.Euler(),cc=new T.Color();
    list.forEach((t,i)=>{q.compose(new T.Vector3(t[0],0,t[1]),new T.Quaternion().setFromEuler(e.set(0,t[3],0)),new T.Vector3(t[2],t[2],t[2]));im.setMatrixAt(i,q);cc.setHex(cols[t[4]*cols.length|0]);im.setColorAt(i,cc)});im.castShadow=true;im.receiveShadow=true;w.add(im);
    if(P.snow&&geo===conif){const cm2=new T.InstancedMesh(caps,new T.MeshStandardMaterial({color:0xffffff,roughness:1}),list.length);list.forEach((t,i)=>{q.compose(new T.Vector3(t[0],0,t[1]),new T.Quaternion().setFromEuler(e.set(0,t[3],0)),new T.Vector3(t[2],t[2],t[2]));cm2.setMatrixAt(i,q)});sway(cm2.material);w.add(cm2)}};
  mk(conif,T1,P.con);mk(P.snow?bare:decid,T2,P.dec);
  /* ҳалқа (танланган ОП) */
  ring=new T.Mesh(new T.RingGeometry(9.5,10.6,48),new T.MeshBasicMaterial({color:0xf0a81c,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.35;ring.visible=false;w.add(ring);
  /* белгилар (ОП рақами ва бажарган/жами) */
  OP.forEach(op=>{const c=document.createElement('canvas');c.width=512;c.height=200;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(BW(),BH(),1);s.position.set(op.x-1.5,11.2,op.z+1.5);s.renderOrder=10;s.userData.op=op.i;w.add(s);hit.push(s);badges.push({s,c,t,cnt:null})});
  /* ҳамшира (GPS ёниқ бўлса юради) */
  OP.forEach(op=>{for(let k=0;k<2;k++){const g=new T.Group(),b=new T.Mesh(new T.CylinderGeometry(.32,.4,1.2,8),M(k?0x2f6fb0:0x17804f)),h=new T.Mesh(new T.SphereGeometry(.3,8,8),M(0xf1c9a5));b.position.y=.8;h.position.y=1.65;g.add(b,h);g.visible=false;w.add(g);
    const hs=op.houses.length?op.houses[k%op.houses.length]:[op.x+6,op.z+12];anim.walk.push({g,op:op.i,k,a:[op.x+(k?1.6:-1.6),op.z+7.4],b:[hs[0],hs[1]+1.6],t:rnd(),v:1.6+rnd()*.6,dir:1,on:false})}});
  seasonFx(w,M);badgeAll();introT=TEST?99:introT;buildStaff();
};

/* ---- фасл жонлантиргичлари ---- */
const spr=(col,draw,sz=64)=>ctex(sz,sz,(k,w,h)=>{k.clearRect(0,0,w,h);draw(k,w,h,col)},false);
const seasonFx=(w,M)=>{
  const f=fasl,cnt=f=='qish'?3200:f=='bahor'?900:f=='kuz'?700:0;
  if(cnt){const pos=new Float32Array(cnt*3),col=new Float32Array(cnt*3),ph=new Float32Array(cnt),vy=new Float32Array(cnt);const cc=new T.Color(),lc=[0xd9731c,0xc8461f,0xe6a82a,0xb8541e,0x9a3a1c];
    for(let i=0;i<cnt;i++){pos[i*3]=fr(-120,120);pos[i*3+1]=fr(0,70);pos[i*3+2]=fr(-85,85);ph[i]=fr(0,6.28);vy[i]=f=='qish'?fr(1.4,2.8):f=='bahor'?fr(1.6,2.6):fr(2.2,3.6);cc.setHex(f=='kuz'?lc[i%5]:f=='bahor'?(i%3?0xf7b3cf:0xffffff):0xffffff);col[i*3]=cc.r;col[i*3+1]=cc.g;col[i*3+2]=cc.b}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
    const tx=f=='qish'?spr('#fff',(k,ww,hh)=>{const r=k.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,'#fff');r.addColorStop(1,'#fff0');k.fillStyle=r;k.fillRect(0,0,ww,hh)}):
      f=='bahor'?spr('#fff',(k)=>{k.fillStyle='#fff';k.beginPath();k.ellipse(32,32,22,13,.5,0,7);k.fill()}):
      spr('#fff',(k)=>{k.fillStyle='#fff';k.beginPath();k.moveTo(8,32);k.quadraticCurveTo(32,4,56,32);k.quadraticCurveTo(32,60,8,32);k.fill()});
    const pm=new T.PointsMaterial({size:f=='qish'?1.15:f=='bahor'?1.0:1.4,map:tx,vertexColors:true,transparent:true,depthWrite:false,sizeAttenuation:true,opacity:f=='qish'?.95:1,alphaTest:.02});
    const pts=new T.Points(g,pm);pts.frustumCulled=false;w.add(pts);anim.part={pos,ph,vy,cnt,f,g}}
  /* тутун (қишда кучли, кузда сал) */
  if(f=='qish'||f=='kuz'||tun)anim.smoke.forEach(c=>{const tx=spr('#fff',(k)=>{const r=k.createRadialGradient(32,32,4,32,32,30);r.addColorStop(0,'#ffffffcc');r.addColorStop(1,'#ffffff00');k.fillStyle=r;k.fillRect(0,0,64,64)});
    for(let i=0;i<8;i++){const s=new T.Sprite(new T.SpriteMaterial({map:tx,color:f=='qish'?0xffffff:0xd8d0c4,transparent:true,depthWrite:false,opacity:0}));s.scale.set(1,1,1);w.add(s);c.s.push({s,t:i/8})}});
  else anim.smoke.forEach(c=>c.s=[]);
  /* булутлар */
  const nc=f=='yoz'?7:f=='bahor'?4:f=='kuz'?6:5,cm=new T.MeshStandardMaterial({color:f=='kuz'?0xd8d4d0:f=='qish'?0xeef2f6:0xffffff,roughness:1,emissive:0xffffff,emissiveIntensity:tun?.04:.18,flatShading:true});
  for(let i=0;i<nc;i++){const g=new T.Group();for(let k=0;k<6;k++){const s=new T.Mesh(new T.IcosahedronGeometry(fr(4,7),1),cm);s.position.set(k*5-12+fr(-2,2),fr(-1.5,2),fr(-3,3));s.scale.y=.6;s.castShadow=true;g.add(s)}g.scale.setScalar(.55);g.position.set(fr(-150,150),fr(58,72),fr(-70,60));g.userData.v=fr(1.2,2.6);w.add(g);anim.clouds.push(g)}
  /* қушлар ва капалаклар */
  const bird=()=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:f=='kuz'?0x3a3a3a:0x2a2a2a,side:T.DoubleSide}),mk2=s=>{const sh=new T.BufferGeometry();sh.setAttribute('position',new T.Float32BufferAttribute([0,0,0, s*1.5,0,-.3, s*1.2,0,.4],3));const p=new T.Group(),m2=new T.Mesh(sh,m);p.add(m2);return p};
    const a=mk2(1),b=mk2(-1);g.add(a,b,new T.Mesh(new T.SphereGeometry(.22,6,6),m));g.userData={a,b};w.add(g);return g};
  const bn=f=='yoz'?10:f=='kuz'?9:f=='bahor'?6:0;for(let i=0;i<bn;i++){const g=bird();g.userData.k=f=='kuz'?'v':'c';g.userData.i=i;g.userData.r=fr(55,90);g.userData.ph=fr(0,6.28);g.userData.y=fr(30,42);g.userData.sp=fr(.12,.2);anim.birds.push(g)}
  const fn=f=='bahor'?26:f=='yoz'?18:0;for(let i=0;i<fn;i++){const g=new T.Group(),c=pick([0xffa726,0xffffff,0xffe066,0xf06292]),m=new T.MeshBasicMaterial({color:c,side:T.DoubleSide}),mk2=s=>{const q=new T.PlaneGeometry(.7,.6);q.translate(s*.35,0,0);const p=new T.Group();p.add(new T.Mesh(q,m));return p};const a=mk2(1),b=mk2(-1);g.add(a,b);g.userData={a,b,x:fr(-50,50),z:fr(-40,40),p:fr(0,6.28),sp:fr(.25,.5),r:fr(6,16)};w.add(g);anim.fly.push(g)}
};

/* ---- белгилар ---- */
const drawBadge=(i)=>{const d=D[i+1],b=badges[i];if(!d||!b)return;const key=JSON.stringify([d.b,d.j,d.o,d.x,d.gps]);if(b.cnt==key)return;b.cnt=key;const c=b.c,k=c.getContext('2d'),Wd=c.width,Hd=c.height;k.clearRect(0,0,Wd,Hd);
  k.fillStyle='#fff';k.strokeStyle='#123a5c';k.lineWidth=7;rrect(k,6,6,Wd-12,Hd-12,44);k.fill();k.stroke();
  k.fillStyle='#123a5c';k.beginPath();k.arc(86,Hd/2,58,0,7);k.fill();k.fillStyle='#fff';k.font=`700 ${d.i>9?62:72}px ${FN}`;k.textAlign='center';k.textBaseline='middle';k.fillText(d.i,86,Hd/2+3);
  k.fillStyle='#123a5c';k.font=`700 66px ${FN}`;k.textAlign='left';k.fillText(d.j?`${d.b} / ${d.j}`:'–',166,72);
  const x0=166,bw=Wd-x0-36,y=122,h=26;k.fillStyle='#dfe5df';rrect(k,x0,y,bw,h,13);k.fill();
  if(d.j){const ws=[d.b,d.o,d.x].map(v=>v/d.j*bw),cl=['#17804f','#e0a21b','#c23b32'];let xx=x0;k.save();rrect(k,x0,y,bw,h,13);k.clip();ws.forEach((v,q)=>{k.fillStyle=cl[q];k.fillRect(xx,y,v+.5,h);xx+=v});k.restore()}
  if(d.gps>0){k.fillStyle='#17804f';k.beginPath();k.arc(Wd-50,52,28,0,7);k.fill();k.fillStyle='#fff';k.font=`700 34px ${FN}`;k.textAlign='center';k.fillText(d.gps,Wd-50,55)}
  b.t.needsUpdate=true};
const badgeAll=()=>{for(let i=0;i<20;i++)drawBadge(i);dimAll()};
const dimAll=()=>{badges.forEach((b,i)=>{b.s.material.opacity=1;b.s.visible=!(selOp&&(tor||selOp!=i+1))});roofM.forEach((m,i)=>{m.emissive.setHex((i+1==selOp||i+1==hov)?0x6a4100:0x000000)})};
const popup=(i,n)=>{const c=document.createElement('canvas');c.width=192;c.height=96;const k=c.getContext('2d');k.fillStyle='#17804f';rrect(k,4,8,184,80,40);k.fill();k.fillStyle='#fff';k.font=`700 54px ${FN}`;k.textAlign='center';k.textBaseline='middle';k.fillText('+'+n,96,50);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,opacity:0}));s.scale.set(4.4,2.2,1);s.renderOrder=12;const op=OP[i];s.position.set(op.x-1.5,15,op.z+1.5);world.add(s);anim.pop.push({s,t:0,y0:15})};

/* ---- ОП танланганда: камера ОПга яқинлашади, ходимлар бино олдида туради ---- */
const fly=()=>{lastAct=performance.now()/1000;if(selOp&&OP[selOp-1]){const q=OP[selOp-1];const rw=Math.max(1,Math.ceil(Math.ceil(staffD.length/2)/(tor?2:4)));if(tor){ctrT.set(q.x-2,LIFT,q.z-3+Math.min(rw*5.2,15)/2-1);ct.zm=7.2/Math.tan(HF/2)/D0;ct.el=54}else{ctrT.set(q.x-2,LIFT,q.z-3+rw*2.6);ct.zm=.22+rw*.04;ct.el=52}ct.az=0}else{ctrT.set(tor?-2.5:-1,0,2);Object.assign(ct,cam0)}if(TEST){ctr.copy(ctrT);Object.assign(cm,ct)}};
const SCOL={0:0xc23b32,1:0xe0a21b,2:0x17804f,3:0x9aa7b3};
const fgeo={b:new T.CylinderGeometry(.42,.55,1.5,10),h:new T.SphereGeometry(.4,12,12),r:new T.RingGeometry(.9,1.15,24)};
const fmat={};const fm=c=>fmat[c]||(fmat[c]=new T.MeshStandardMaterial({color:c,roughness:.7}));
const nomQ=n=>{const a=String(n||'').trim().split(/\s+/);return a[0]+(a[1]?' '+a[1][0]+'.':'')};
const buildStaff=()=>{if(staffG){world.remove(staffG);staffG.traverse(n=>{if(n.isSprite){n.material.map.dispose();n.material.dispose()}});staffG=null}
  if(hidG){hidG.visible=true;hidG=null}ich=null;badges.forEach(b=>{if(b&&b.y0){b.s.position.copy(b.y0);b.y0=null}});
  hit=hit.filter(h=>!h.userData.k);FIG.length=0;if(!selOp||!staffD.length||!OP[selOp-1])return;
  const q=OP[selOp-1],g=new T.Group();world.add(g);staffG=g;g.position.y=LIFT;
  if(clin[selOp-1]){hidG=clin[selOp-1];hidG.visible=false}
  const R=tor?2:4,RW=4.8,RD=5.2,n=staffD.length,rows=Math.ceil(Math.ceil(n/2)/R),cx=q.x-2,zb=q.z-3,W=R*RW;ich={cx,zb,d:rows*RD};{const b=badges[selOp-1];if(b){b.y0??=b.s.position.clone();b.s.position.set(cx,LIFT+6.4,zb-.6)}}
  const MM=(c)=>new T.MeshStandardMaterial({color:c,roughness:.85});
  const bx=(bw,bh,bd,m,x,y,z)=>{const e=new T.Mesh(new T.BoxGeometry(bw,bh,bd),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;g.add(e);return e};
  const mW=MM(0xf3ece0),mP=MM(0xffffff),mD=MM(0x8a5a2b),mF=[MM(0xd8b47a),MM(0xe9cd96)],mFr=MM(0xa97c45),mR=MM(0xc23b32);
  bx(W+.8,.3,rows*RD+.8,mFr,cx,.15,zb+rows*RD/2);
  bx(W+.8,3.4,.4,mW,cx,2,zb-.3);bx(.4,2.4,rows*RD+.6,mW,cx-W/2-.2,1.5,zb+rows*RD/2);bx(.4,2.4,rows*RD+.6,mW,cx+W/2+.2,1.5,zb+rows*RD/2);
  bx(1.6,.45,.3,mR,cx,3.2,zb-.05);bx(.45,1.6,.3,mR,cx,3.2,zb-.05);
  for(let c=1;c<R;c++)bx(.2,1.3,rows*RD,mP,cx-W/2+c*RW,.95,zb+rows*RD/2);
  for(let r=1;r<rows;r++)bx(W,1.3,.2,mP,cx,.95,zb+r*RD);
  for(let m=0;m<rows*R;m++){const row=m/R|0,col=m%R,rx=cx-W/2+col*RW+RW/2,rz=zb+row*RD+RD/2;bx(RW-.3,.06,RD-.3,mF[(row+col)%2],rx,.33,rz);if(m<Math.ceil(n/2))bx(1.9,.9,.7,mD,rx,.78,rz-RD/2+.8)}
  staffD.forEach((d,i)=>{const room=i>>1,slot=i&1,row=room/R|0,col=room%R,x=cx-W/2+col*RW+RW/2+(slot?1.2:-1.2),z=zb+row*RD+RD/2+.9,per=2,inRow=0;
    const f=new T.Group();f.position.set(x,.3,z);const b=new T.Mesh(fgeo.b,fm(SCOL[d.s]));b.position.y=.95;b.castShadow=true;const h=new T.Mesh(fgeo.h,fm(0xf1c9a5));h.position.y=2.0;h.castShadow=true;f.add(b,h);
    if(d.k==staffK){const r=new T.Mesh(fgeo.r,new T.MeshBasicMaterial({color:0xf0a81c,side:T.DoubleSide,transparent:true,opacity:.9}));r.rotation.x=-Math.PI/2;r.position.y=.08;f.add(r)}
    const c=document.createElement('canvas');c.width=300;c.height=96;const k=c.getContext('2d');k.fillStyle='#fff';k.strokeStyle=d.k==staffK?'#f0a81c':'#123a5c';k.lineWidth=d.k==staffK?7:4;rrect(k,4,4,292,88,22);k.fill();k.stroke();k.fillStyle='#123a5c';k.font=`700 30px ${FN}`;k.textAlign='center';k.textBaseline='middle';let t=nomQ(d.n);while(k.measureText(t).width>270&&t.length>4)t=t.slice(0,-2);k.fillText(t,150,30);k.fillStyle='#5a6b7b';k.font=`500 21px ${FN}`;let r2=String(d.r||'');while(k.measureText(r2).width>270&&r2.length>4)r2=r2.slice(0,-2);k.fillText(r2,150,57);{const ts=(d.t||[]).slice(0,8),gp=34,x0=150-(ts.length-1)*gp/2;ts.forEach((st,j)=>{k.beginPath();k.arc(x0+j*gp,79,12,0,7);k.fillStyle='#'+(SCOL[st]??SCOL[3]).toString(16).padStart(6,'0');k.fill();k.lineWidth=2;k.strokeStyle='#fff';k.stroke()})}
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true}));sp.scale.set(4.0,1.28,1);sp.position.set(0,3.3+slot*(tor?2.25:1.3),0);sp.renderOrder=9;sp.userData.k=d.k;f.add(sp);hit.push(sp);
    const hb=new T.Mesh(new T.BoxGeometry(2.3,3.4,2.3),new T.MeshBasicMaterial({visible:false}));hb.position.y=1.7;hb.userData.k=d.k;f.add(hb);hit.push(hb);
    g.add(f);FIG.push({f,ph:i*.7,s:d.s})})};

/* ---- ҳар кадр ---- */
const V=new T.Vector3();
const tick=(dt,t)=>{time+=dt;U.t.value=t;
  if(anim.water){anim.water.offset.x-=dt*(PAL[fasl].wsp||.02)*(tun?.6:1)}
  /* камера */
  ctr.lerp(ctrT,1-Math.pow(.003,dt));const idle=!selOp&&t-lastAct>18;if(idle){ct.az=Math.sin(t*.05)*(tor?2.5:7);ct.el=cam0.el+Math.sin(t*.037)*3;ct.zm+= (cam0.zm-ct.zm)*dt*.2}
  const k=1-Math.pow(.001,dt);cm.az+=(ct.az-cm.az)*k;cm.el+=(ct.el-cm.el)*k;cm.zm+=(ct.zm-cm.zm)*k;camSet();
  FIG.forEach(q=>{q.f.position.y=Math.abs(Math.sin(t*2.2+q.ph))*(q.s==2?.05:.14)});
  /* кириш */
  if(introT>=0&&introT<99){introT+=dt;clin.forEach((g,i)=>{const e=ease((introT-i*.05)/.7);g.scale.setScalar(Math.max(.001,e));g.position.y=(1-Math.min(1,e))*-3;const b=badges[i];if(b)b.s.scale.set(BW()*Math.max(.001,e),BH()*Math.max(.001,e),1)});if(introT>2.2){introT=99;clin.forEach(g=>{g.scale.setScalar(1);g.position.y=0})}}
  /* зарралар */
  const p=anim.part;if(p){const a=p.pos,wind=p.f=='kuz'?3.2:p.f=='bahor'?1.8:.9;for(let i=0;i<p.cnt;i++){const j=i*3;a[j+1]-=p.vy[i]*dt;a[j]+=(Math.sin(t*.7+p.ph[i])*1.1+wind)*dt;a[j+2]+=Math.cos(t*.5+p.ph[i])*.6*dt;if(a[j+1]<0||a[j]>125){a[j+1]=70+fr(0,8);a[j]=a[j]>125?-125:fr(-120,120);a[j+2]=fr(-85,85)}}p.g.attributes.position.needsUpdate=true}
  /* тутун */
  anim.smoke.forEach(c=>c.s.forEach(q=>{q.t=(q.t+dt*.11)%1;const u=q.t;q.s.position.set(c.x+u*3.2+Math.sin(u*9+c.x)*.4,c.y+u*9,c.z+Math.cos(u*7)*.3);const sc=1+u*3.4;q.s.scale.set(sc,sc,1);q.s.material.opacity=Math.sin(u*Math.PI)*.55}));
  /* булутлар */
  anim.clouds.forEach(g=>{g.position.x+=g.userData.v*dt;if(g.position.x>170)g.position.x=-170});
  /* қушлар */
  anim.birds.forEach(g=>{const u=g.userData,f=Math.sin(t*9+u.ph)*.6;u.a.rotation.z=f;u.b.rotation.z=-f;
    if(u.k=='c'){const a=t*u.sp+u.ph;g.position.set(Math.cos(a)*u.r,u.y+Math.sin(a*2)*2,Math.sin(a)*u.r*.7);g.rotation.y=-a-Math.PI/2}
    else{const x=((t*7+u.i*6)%300)-150;g.position.set(x,u.y+Math.abs(u.i-4)*-.9+30-30+ (u.i%2?1.5:0),-20-(u.i>>1)*-3.5+ (u.i-4)*-2.6);g.rotation.y=-Math.PI/2}});
  anim.fly.forEach(g=>{const u=g.userData,a=t*u.sp+u.p;g.position.set(u.x+Math.cos(a)*u.r,2.2+Math.sin(a*1.7)*1.2,u.z+Math.sin(a*1.3)*u.r*.6);g.rotation.y=a;const f=Math.sin(t*16+u.p)*.9;u.a.rotation.z=f;u.b.rotation.z=-f});
  /* ҳамширалар */
  anim.walk.forEach(q=>{const d=D[q.op],on=!!d&&d.gps>q.k;if(on!=q.on){q.on=on;q.g.visible=on}if(!on)return;const L=Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1])||1;q.t+=q.dir*dt*q.v/L;if(q.t>1){q.t=1;q.dir=-1}if(q.t<0){q.t=0;q.dir=1}
    q.g.position.set(q.a[0]+(q.b[0]-q.a[0])*q.t,Math.abs(Math.sin(t*9+q.k))*.12,q.a[1]+(q.b[1]-q.a[1])*q.t)});
  /* ҳалқа ва +N */
  if(selOp&&ring){ring.visible=true;const o=OP[selOp-1];ring.position.x=o.x-2;ring.position.z=o.z+1;const s=1+Math.sin(t*3)*.05;ring.scale.set(s,s,1)}else if(ring)ring.visible=false;
  for(let i=anim.pop.length-1;i>=0;i--){const q=anim.pop[i];q.t+=dt;const u=q.t/2.8;q.s.position.y=q.y0+ease(Math.min(1,q.t/.5))*4+u*4;q.s.material.opacity=Math.min(1,q.t/.25)*(u>.75?Math.max(0,(1-u)/.25):1);if(q.t>2.8){world.remove(q.s);q.s.material.map.dispose();q.s.material.dispose();anim.pop.splice(i,1)}}
};

/* ---- цикл, сифат ---- */
let run=true,raf=0,tp=0,ft=[],tq=0;
let nf=0;const loop=tm=>{if(TEST&&nf>=4){if(nf==4){nf++;const im=new Image();im.src=cv.toDataURL();const r=cv.getBoundingClientRect();im.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:5`;document.body.appendChild(im)}return}raf=requestAnimationFrame(loop);if(!run)return;nf++;const dt=Math.max(.001,Math.min(.05,(tm-tp)/1000||.016));tp=tm;
  tick(dt,tm/1000);R.render(S,cam);
  ft.push(dt);if(ft.length>90){const av=ft.reduce((a,b)=>a+b,0)/ft.length;ft=[];
    if(av>.042&&!TEST){if(pr>1){pr=1;sm=1024;setQ();resize()}else if(R.shadowMap.enabled&&sm>1024){sm=1024;setQ()}else if(R.shadowMap.enabled&&av>.06){R.shadowMap.enabled=false;sun.castShadow=false;world.traverse(n=>{if(n.material)n.material.needsUpdate=true})}}}};

/* ---- сичқонча ва тегиш ---- */
const rc=new T.Raycaster(),nd=new T.Vector2();
const pickH=e=>{const r=cv.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));rc.setFromCamera(nd,cam);const h=rc.intersectObjects(selOp?hit.filter(q=>q.userData.k||(!tor&&q.visible)):hit,false),y=h.find(q=>q.object.isSprite&&q.object.userData.k)||h[0];return y?y.object.userData:null};
let dn=null,mv=0;const PT=new Map();let pin=null;
const zmin=()=>selOp?(tor?.08:.18):(tor?.25:.55);
const surish=(dx,dy)=>{const u=2*Math.tan(HF/2)*D0*cm.zm/W;ctrT.x-=dx*u;ctrT.z-=dy*u/Math.sin(cm.el*Math.PI/180);
  const c=(v,a,b)=>Math.max(a,Math.min(b,v));if(ich){ctrT.x=c(ctrT.x,ich.cx-5,ich.cx+5);ctrT.z=c(ctrT.z,ich.zb,ich.zb+ich.d)}else{ctrT.x=c(ctrT.x,-45,42);ctrT.z=c(ctrT.z,-36,38)}ctr.x=ctrT.x;ctr.z=ctrT.z};
cv.addEventListener('pointerdown',e=>{PT.set(e.pointerId,{x:e.clientX,y:e.clientY});lastAct=performance.now()/1000;cv.setPointerCapture(e.pointerId);
  if(PT.size==2){const[a,b]=[...PT.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:ct.zm};dn=null;mv=99;return}
  dn={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,az:ct.az,el:ct.el,b:e.pointerType!='mouse'};mv=0;cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{lastAct=performance.now()/1000;if(PT.has(e.pointerId))PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pin&&PT.size>1){const[a,b]=[...PT.values()];ct.zm=cm.zm=Math.max(zmin(),Math.min(1.3,pin.z*pin.d/(Math.hypot(a.x-b.x,a.y-b.y)||1)));return}
  if(dn){const dx=e.clientX-dn.x,dy=e.clientY-dn.y;mv=Math.max(mv,Math.hypot(dx,dy));if(mv>(dn.b?9:5)){if(dn.b)surish(e.clientX-dn.lx,e.clientY-dn.ly);else{ct.az=Math.max(-40,Math.min(40,dn.az-dx*.22));ct.el=Math.max(32,Math.min(72,dn.el+dy*.18))}}dn.lx=e.clientX;dn.ly=e.clientY}
  else if(e.pointerType=='mouse'){const h=pickH(e),n=h&&h.op||0;if(n!=hov){hov=n;dimAll()}cv.style.cursor=h?'pointer':'grab'}});
let tanBos=null;const qoyv=e=>{PT.delete(e.pointerId);if(PT.size<2)pin=null};
cv.addEventListener('pointercancel',e=>{qoyv(e);dn=null});
cv.addEventListener('pointerup',e=>{qoyv(e);const was=dn&&mv<=(dn.b?9:5),bq=dn&&dn.b;dn=null;cv.style.cursor=hov?'pointer':'grab';tanBos=was?()=>{const h=pickH(e);if(h&&h.k)o.odam&&o.odam(h.k);else if(bq&&selOp)return;else o.tanla&&o.tanla(h?h.op:0)}:null});
cv.addEventListener('pointerleave',()=>{if(hov){hov=0;dimAll()}});
/* танлов click'да: pointerup'да қилинса, ўша босиш янги чиққан карта тугмасига ҳам тушади */
cv.addEventListener('click',e=>{e.stopPropagation();const f=tanBos;tanBos=null;f&&f()});
cv.addEventListener('wheel',e=>{e.preventDefault();lastAct=performance.now()/1000;ct.zm=Math.max(zmin(),Math.min(1.3,ct.zm*Math.exp(e.deltaY*.0012)))},{passive:false});
cv.addEventListener('dblclick',()=>{if(tor)return fly();Object.assign(ct,cam0);lastAct=performance.now()/1000});
cv.tabIndex=0;cv.addEventListener('keydown',e=>{if(e.key=='Escape'&&selOp)o.tanla&&o.tanla(0)});
new ResizeObserver(resize).observe(el);

setQ();resize();Object.assign(ct,cam0);Object.assign(cm,cam0);if(tor){ctrT.x=ctr.x=-2.5}build();lastAct=-99;tp=performance.now();raf=requestAnimationFrame(loop);
window.V3_dbg=TEST?{S,cam,R,set:(f,t)=>{fasl=f;tun=t;build()}}:0;

return{
  yangi(l,op,kalit){l.forEach(d=>{const e=oldB[d.i];if(e&&e.k===kalit&&d.b>e.b&&introT>=99)popup(d.i-1,d.b-e.b);oldB[d.i]={b:d.b,k:kalit};D[d.i]=d});const yo=selOp;selOp=op||0;badgeAll();if(yo!==selOp){fly();buildStaff()}},
  xodim(l,kk){const had=staffD.length,yn=kk&&kk!=staffK;staffD=l||[];staffK=kk||null;if(selOp&&!had&&staffD.length)fly();buildStaff();if(tor&&yn&&ich){const i=staffD.findIndex(q=>q.k==kk);if(i>=0)ctrT.z=ich.zb+((i>>2)+.5)*5.2-1}},
  pauza(x){if(x==!run)return;run=!x;if(!run)cancelAnimationFrame(raf);else{tp=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}},
  kirish(){if(!TEST)introT=0},
  fasl(x){if(PAL[x]){fasl=x;build()}}
}}
})();

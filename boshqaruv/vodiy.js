/* Оқдарё манзараси: дарё, далалар, 20 та ОП. Жойлашуви схема, ҳақиқий харита эмас.
   Vodiy(el,{bos}) -> {yangi(l,op), pauza(x)}; l = [{i,b,j,o,x,gps}] (бажарган, жами, очган, очмаган, GPS ёниқ сони) */
window.Vodiy=(el,{bos}={})=>{
const ID=bos?'vb':'vk',W=1200,H=840,tinch=!window.gsap||matchMedia('(prefers-reduced-motion: reduce)').matches;
let u=7;const r=()=>(u=(u*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r();
const X=[125,362,600,838,1075],Y=[92,262,540,712];
const OP=[...Array(20)].map((_,i)=>({i:i+1,x:X[i%5]+rr(-14,14),y:Y[i/5|0]+rr(-10,10)}));
/* далалар: бурчаклари суриб чизилган катаклар */
const nx=21,ny=11,v=[...Array(ny+1)].map((_,b)=>[...Array(nx+1)].map((_,a)=>[(a-6)*W/9+rr(-26,26),(b-2)*H/7+rr(-20,20)]));
const RG=['#9dbb86','#b4c990','#86a878','#cdd3a0','#c2aa88','#a8c39a','#d8cda6'],NQ=['','e1','e2','e3','',''];
let dala='';for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){const q=[v[b][a],v[b][a+1],v[b+1][a+1],v[b+1][a]],cx=q.reduce((s,p)=>s+p[0],0)/4,cy=q.reduce((s,p)=>s+p[1],0)/4,d='M'+q.map(p=>p.map((c,i)=>(c+([cx,cy][i]-c)*.05).toFixed(1)).join()).join('L')+'Z',n=NQ[r()*6|0];
  dala+=`<path d="${d}" fill="${RG[r()*7|0]}" stroke-linejoin="round"/>`+(n?`<path d="${d}" fill="url(#${ID}${n})"/>`:'')}
const DR='M-900 400C-700 340 -560 470 -360 440S-170 492 -40 432C90 372 190 372 300 402S500 452 620 408S840 352 950 396S1130 436 1240 376S1500 340 1640 400S1900 440 2100 390';
const uy=(x,y)=>`<g class="v-uy" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M-10 0V-9L0 -17L10 -9V0Z" fill="#fffdf8"/><path d="M-13 -8L0 -19L13 -8" fill="none" stroke="#8a5a44" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M-3 0V-7H3V0Z" fill="#8a5a44"/><g class="v-ok"><circle cy="-27" r="8" fill="#17804f"/><path d="M-3.6 -27L-1 -24.2L3.8 -29.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
const daraxt=(x,y,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><path d="M-1.6 0H1.6V-9H-1.6Z" fill="#7a5b45"/><ellipse cy="-20" rx="6.5" ry="14" fill="#4f7f5a"/><path d="M0 -34A6.5 14 0 0 1 0 -6Z" fill="#3f6c4b"/></g>`;
/* бино: оқ девор, кўк том; рақам пештоқда */
const bino=o=>`<g class="v-op" data-op="${o.i}" transform="translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})"${bos?` tabindex="0" role="button" aria-label="${o.i}-ОП"`:''}><g class="v-in">
<ellipse cy="32" rx="52" ry="7" fill="#2c4a35" opacity=".22"/><rect x="-44" y="-10" width="88" height="42" fill="#fff"/><path d="M12 -10H44V32H12Z" fill="#e6eef3"/><path class="v-tom" d="M-51 -10L-39 -31H39L51 -10Z" fill="#2f6f9f"/><path d="M0 -31H39L51 -10H0Z" fill="#255b85"/>
<rect x="-20" y="-41" width="40" height="29" rx="4" fill="#fff" stroke="#123a5c" stroke-width="2.5"/><text y="-19.5" text-anchor="middle" font-size="21" font-weight="700" fill="#123a5c">${o.i}</text>
${[-36,-21,14,29].map(x=>`<rect x="${x}" y="-2" width="9" height="12" fill="#8fc0dc"/>`).join('')}<rect x="-6" y="8" width="12" height="24" fill="#123a5c"/><path d="M-40 18H-14M14 18H40" stroke="#c4d3dd" stroke-width="2"/></g>
<g class="v-yor" transform="translate(0 40)"><rect x="-48" width="96" height="33" rx="6" fill="#fff" stroke="#123a5c" stroke-opacity=".25"/><text class="v-son" y="18" text-anchor="middle" font-size="17" font-weight="700" fill="#14283c"></text><rect x="-41" y="23" width="82" height="5" rx="2.5" fill="#dfe6eb"/><g class="v-b"><rect class="b2" x="-41" y="23" height="5" width="0" fill="#17804f"/><rect class="b1" x="-41" y="23" height="5" width="0" fill="#d08a12"/><rect class="b0" x="-41" y="23" height="5" width="0" fill="#c23b32"/></g></g></g>`;
const ham=o=>`<g class="v-ham" data-h="${o.i}"><g class="v-tan"><ellipse cy="1" rx="8" ry="2.6" fill="#2c4a35" opacity=".28"/><path class="v-oy" d="M-3 0V-9M3 0V-9" stroke="#123a5c" stroke-width="3.4" stroke-linecap="round"/><path d="M-7.5 -7Q-6 -24 0 -24T7.5 -7Z" fill="#fff" stroke="#9fb6c6" stroke-width="1"/><rect x="4.6" y="-15" width="8" height="8" rx="1.8" fill="#c23b32"/><path d="M8.6 -13.4V-8.6M6.2 -11H11" stroke="#fff" stroke-width="1.5"/><circle cy="-29" r="5.6" fill="#e9b995"/><path d="M-6 -30Q-6 -37 0 -37T6 -30Q0 -33 -6 -30Z" fill="#fff" stroke="#9fb6c6" stroke-width="1"/></g></g>`;
/* ҳар ОП ёнида ҳамшира борадиган иккита уй */
OP.forEach(o=>{const s=o.i%5==0?-1:o.i%5==1?1:r()<.5?-1:1;o.u=[[o.x+s*rr(82,92),o.y+rr(-8,2)],[o.x+s*rr(100,112),o.y+rr(40,52)]].map(p=>[Math.max(24,Math.min(W-24,p[0])),p[1]]);o.e=[o.x,o.y+37]});
const yolak=o=>`M${o.e}L${o.u[0][0]} ${o.u[0][1]+5}L${o.u[1][0]} ${o.u[1][1]+5}`;
let dar='';for(let i=0;i<46;i++){const x=rr(20,W-20),y=rr(40,H-14);if(Math.abs(y-404)<62||OP.some(o=>Math.abs(o.x-x)<72&&y>o.y-52&&y<o.y+106||o.u.some(p=>Math.hypot(p[0]-x,p[1]-y)<34)))continue;dar+=daraxt(x,y,rr(.75,1.15))}
el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid ${bos?'meet':'slice'}" ${bos?'role="group" aria-label="20 та ОП схемаси"':'aria-hidden="true"'} font-family="Golos Text,Segoe UI,Arial,sans-serif"><defs>
<pattern id="${ID}e1" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 4H9" stroke="#51703f" stroke-opacity=".28" stroke-width="2"/></pattern><pattern id="${ID}e2" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><path d="M0 5H11" stroke="#fff" stroke-opacity=".38" stroke-width="2.4"/></pattern><pattern id="${ID}e3" width="17" height="17" patternUnits="userSpaceOnUse" patternTransform="rotate(12)"><circle cx="8" cy="8" r="4" fill="#4f7f5a" fill-opacity=".5"/></pattern></defs>
<rect x="-900" y="-900" width="3000" height="2640" fill="#e3e9d6"/>${dala}
<path d="${DR}" fill="none" stroke="#7fa5a0" stroke-width="66" stroke-opacity=".55"/><path d="${DR}" fill="none" stroke="#a5cfe0" stroke-width="54"/><path d="${DR}" fill="none" stroke="#e9f5fa" stroke-width="38"/><path class="v-oq" d="${DR}" fill="none" stroke="#8fc3d8" stroke-width="3" stroke-dasharray="46 74" stroke-linecap="round" transform="translate(0 -8)"/><path class="v-oq" d="${DR}" fill="none" stroke="#8fc3d8" stroke-width="3" stroke-dasharray="30 90" stroke-linecap="round" transform="translate(0 9)"/>
${[[481,1],[957,-1]].map(([x])=>`<path d="M${x} -300V${H+300}" stroke="#f6f3ea" stroke-width="13"/><path d="M${x-16} 366H${x+16}V446H${x-16}Z" fill="#cbb79a"/><path d="M${x-16} 366V446M${x+16} 366V446" stroke="#8f7a5e" stroke-width="4"/><path d="M${x} -300V${H+300}" stroke="#cfc8b4" stroke-width="1.6" stroke-dasharray="12 12"/>`).join('')}
${OP.map(o=>`<path d="${yolak(o)}" fill="none" stroke="#fffdf6" stroke-width="5" stroke-linejoin="round" stroke-dasharray="1 9" stroke-linecap="round"/>`).join('')}${dar}${OP.map(o=>o.u.map(p=>uy(...p)).join('')).join('')}${OP.map(bino).join('')}${OP.map(ham).join('')}</svg>`;
const q=(s,p=el)=>p.querySelector(s),qa=(s,p=el)=>[...p.querySelectorAll(s)];
const TL=tinch?null:gsap.timeline(),yur={};
if(!tinch)qa('.v-oq').forEach((p,i)=>TL.to(p,{strokeDashoffset:-120,duration:6+i*2,ease:'none',repeat:-1},0));
const boshla=o=>{const h=q(`[data-h="${o.i}"]`),ok=qa('.v-uy').slice((o.i-1)*2,o.i*2).map(g=>q('.v-ok',g)),tan=q('.v-tan',h);h.style.display='';
  if(tinch){h.setAttribute('transform',`translate(${o.u[0][0]-20} ${o.u[0][1]+6})`);return{kill(){},pause(){},play(){}}}
  const t=gsap.timeline({repeat:-1,repeatDelay:rr(1,4),delay:rr(0,3)}),nq=[[o.u[0][0],o.u[0][1]+6],[o.u[1][0],o.u[1][1]+6]];let a=o.e;
  gsap.set(h,{x:a[0],y:a[1],opacity:0});gsap.set(ok,{scale:0,transformOrigin:'50% 100%'});
  const bor=(b)=>{const s=Math.hypot(b[0]-a[0],b[1]-a[1]);if(Math.abs(b[0]-a[0])>6)t.set(tan,{scaleX:b[0]>a[0]?1:-1,transformOrigin:'0px 0px',svgOrigin:'0 0'});t.to(h,{x:b[0],y:b[1],duration:s/26,ease:'none'});t.to(tan,{y:-2.4,duration:.2,yoyo:true,repeat:Math.max(1,(s/26/.2|0)|1),ease:'sine.inOut'},'<');a=b};
  t.to(h,{opacity:1,duration:.3});nq.forEach((b,i)=>{bor(b);t.to(h,{opacity:0,duration:.25}).to({}, {duration:1.6}).to(h,{opacity:1,duration:.25}).to(ok[i],{scale:1,duration:.45,ease:'back.out(2.4)'},'<')});bor(o.e);t.to(h,{opacity:0,duration:.3}).to(ok,{scale:0,duration:.35,delay:1.5});return t};
qa('.v-ham').forEach(h=>h.style.display='none');qa('.v-ok').forEach(g=>tinch?g.style.display='none':gsap.set(g,{scale:0}));
let toxt=false;const yoq=(o,x)=>{if(x==!!yur[o.i])return;if(x){yur[o.i]=boshla(o);if(toxt)yur[o.i].pause()}else{yur[o.i].kill();delete yur[o.i];q(`[data-h="${o.i}"]`).style.display='none';if(!tinch)gsap.set(qa('.v-uy').slice((o.i-1)*2,o.i*2).map(g=>q('.v-ok',g)),{scale:0})}};
if(!bos){qa('.v-yor').forEach(g=>g.remove());OP.filter(o=>[2,5,7,9,11,13,14,17,20].includes(o.i)).forEach(o=>yoq(o,true))}
/* янги бажарилган топшириқ: бино устидан яшил белги кўтарилади */
const quvon=(g,n)=>{if(tinch)return;const t=document.createElementNS('http://www.w3.org/2000/svg','g');t.innerHTML=`<rect x="-24" y="-15" width="48" height="28" rx="14" fill="#17804f"/><text y="6" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">+${n}</text>`;g.append(t);gsap.fromTo(t,{y:-40,opacity:0,scale:.5},{y:-66,opacity:1,scale:1,duration:.5,ease:'back.out(2)'});gsap.to(t,{y:-92,opacity:0,delay:2.2,duration:.6,onComplete:()=>t.remove()});gsap.fromTo(q('.v-in',g),{y:0},{y:-7,duration:.18,yoyo:true,repeat:1,ease:'power2.out'})};
const old={};
return{yangi(l,op,kalit){l.forEach(d=>{const o=OP[d.i-1],g=q(`.v-op[data-op="${d.i}"]`),e=old[d.i],s=d.j?82/d.j:0,w=[d.b*s,d.o*s,d.x*s];q('.v-son',g).textContent=d.j?`${d.b} / ${d.j}`:'–';
    ['.b2','.b1','.b0'].forEach((c,i)=>{const at={x:-41+w.slice(0,i).reduce((a,b)=>a+b,0),width:w[i]},z=q(c,g);tinch?Object.entries(at).forEach(([n,m])=>z.setAttribute(n,m)):gsap.to(z,{attr:at,duration:.7,ease:'power2.out'})});
    if(e&&e.k===kalit&&d.b>e.b)quvon(g,d.b-e.b);old[d.i]={b:d.b,k:kalit};g.style.opacity=op&&op!=d.i?.38:1;g.setAttribute('aria-pressed',op==d.i);g.setAttribute('aria-label',`${d.i}-ОП: ${d.b} / ${d.j} бажарган`);yoq(o,d.gps>0)})},
  pauza(x){if(x==toxt)return;toxt=x;TL?.paused(x);Object.values(yur).forEach(t=>x?t.pause():t.play())},
  kirish(){if(!tinch)gsap.from(qa('.v-in'),{y:-26,opacity:0,duration:.5,stagger:.025,ease:'back.out(1.6)',clearProps:'transform,opacity'})}}};

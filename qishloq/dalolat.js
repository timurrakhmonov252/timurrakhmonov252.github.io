/* 📄 GPS далолатномаси (xarita.html юклайди, фақат раҳбарга): битта ходимнинг битта куни A4 саҳифага чизилади,
   patronaj-dalolat уни PDF қилиб раҳбарнинг бот чатига юборади. 25.12.2026 тести: «НАМУНА», исмсиз. */
(()=>{
if(ich)return;
const URLD='https://yhljeyxcporqienvdjax.supabase.co/functions/v1/patronaj-dalolat?app',TEST='2026-12-25';
const so=async b=>{let r;try{r=await fetch(URLD,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({init:W?W.initData:'',...b})})}catch(e){throw Error('Интернет узилди. Қайта уриниб кўринг.')}const d=await r.json();if(!r.ok)throw Error(d.err||'Хатолик');return d};
const w=1240,h=1754,X=90,F='"Segoe UI",Roboto,Arial,sans-serif',sn=k=>k.split('-').reverse().join('.');
/* матнни қаторларга бўлиб ёзади, кейинги y ни қайтаради */
const yoz=(c,t,x,y,kenglik,lh,max=99)=>{let q='',n=0;for(const s of String(t).split(/\s+/)){const z=q?q+' '+s:s;if(c.measureText(z).width>kenglik&&q){if(++n>=max){c.fillText(q+'…',x,y);return y+lh}c.fillText(q,x,y);y+=lh;q=s}else q=z}c.fillText(q,x,y);return y+lh};
const rasm=u=>new Promise(r=>{const i=new Image,t=setTimeout(()=>r(null),8000);i.crossOrigin='anonymous';i.onload=()=>{clearTimeout(t);r(i)};i.onerror=()=>{clearTimeout(t);r(null)};i.src=u});
async function harita(c,x0,y0,W2,H2,l,T){
  const P=(la,lo,z)=>{const n=256*2**z,s=Math.sin(la*Math.PI/180);return[(lo+180)/360*n,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]};
  let z=17,a,b;for(;z>8;z--){const p=l.map(q=>P(q[1],q[2],z));a=[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1]))];b=[Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];if(b[0]-a[0]<=W2-140&&b[1]-a[1]<=H2-120)break}
  const ox=(a[0]+b[0])/2-W2/2,oy=(a[1]+b[1])/2-H2/2,xy=q=>{const p=P(q[0],q[1],z);return[x0+p[0]-ox,y0+p[1]-oy]};
  c.save();c.beginPath();c.rect(x0,y0,W2,H2);c.clip();c.fillStyle='#e9eef2';c.fillRect(x0,y0,W2,H2);
  const ish=[];for(let i=Math.floor(ox/256);i*256<ox+W2;i++)for(let j=Math.floor(oy/256);j*256<oy+H2;j++)ish.push(rasm(`https://tile.openstreetmap.org/${z}/${i}/${j}.png`).then(m=>{if(m)c.drawImage(m,x0+i*256-ox,y0+j*256-oy);return!!m}));
  const bor=(await Promise.all(ish)).some(Boolean);
  const yozuv=(t,x,y,f='#13294a')=>{c.font='bold 19px '+F;const k=c.measureText(t).width+16;x=Math.min(Math.max(x-k/2,x0+4),x0+W2-k-4);y=Math.min(Math.max(y,y0+4),y0+H2-34);c.fillStyle='#fff';c.strokeStyle=f;c.lineWidth=2;c.fillRect(x,y,k,28);c.strokeRect(x,y,k,28);c.fillStyle='#13294a';c.fillText(t,x+8,y+21)};
  c.lineJoin=c.lineCap='round';for(const[r,s]of[['#fff',11],['#0b63d6',6]])for(const b of bolak(l)){if(b.u&&s==11)continue;c.strokeStyle=b.u?'#5b6b82':r;c.lineWidth=b.u?4:s;c.setLineDash(b.u?[4,12]:[]);c.beginPath();b.p.forEach((q,i)=>{const p=xy([q[1],q[2]]);i?c.lineTo(...p):c.moveTo(...p)});c.stroke()}c.setLineDash([]);
  T.forEach((t,i)=>{const p=xy([t.la,t.lo]);c.beginPath();c.arc(p[0],p[1],19,0,7);c.fillStyle=t.op&&t.op==D.op?'#178a54':'#b52f29';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();c.fillStyle='#fff';c.font='bold 21px '+F;c.textAlign='center';c.fillText(i+1,p[0],p[1]+8);c.textAlign='left'});
  const f=l[0],e=l[l.length-1],p1=xy([f[1],f[2]]),p2=xy([e[1],e[2]]);yozuv('Бошланди '+soat(f[0]*1e3),p1[0],p1[1]-54,'#d97a00');yozuv('Охирги жой '+soat(e[0]*1e3),p2[0],p2[1]+26,'#0b63d6');
  (D.opl||[]).forEach(o=>{const p=xy([o[1],o[2]]);if(p[0]>x0&&p[0]<x0+W2&&p[1]>y0&&p[1]<y0+H2)yozuv(o[0]+'-ОП',p[0],p[1]+22,o[0]==D.op?'#178a54':'#6b7a90')});
  if(bor){c.font='15px '+F;c.fillStyle='#ffffffd0';c.fillRect(x0+W2-190,y0+H2-22,190,22);c.fillStyle='#333';c.fillText('© OpenStreetMap',x0+W2-182,y0+H2-6)}
  c.restore();c.strokeStyle='#8796a8';c.lineWidth=2;c.strokeRect(x0,y0,W2,H2)}
async function bet(id,test,sabab){
  const k=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,w,h);
  const l=D.iz.length?D.iz:[[Date.parse(D.at)/1e3,D.lat,D.lon]],T=toxtash().map(t=>({...t,op:opda(t.la,t.lo)})),n=D.naz,K2=w-2*X;
  c.fillStyle='#111';c.textAlign='center';c.font='bold 36px '+F;c.fillText(test?'ДАЛОЛАТНОМА (НАМУНА)':'ДАЛОЛАТНОМА № '+id,w/2,92);c.font='24px '+F;c.fillText('Иш вақтидаги жойлашув (GPS) маълумоти',w/2,128);c.textAlign='left';
  let y=172;const qat=(a,b)=>{c.font='bold 23px '+F;c.fillText(a,X,y);const o=c.measureText(a).width+10;c.font='23px '+F;y=yoz(c,b,X+o,y,K2-o,31,2)};
  qat('Ходим:',test?'(намуна, исм ёзилмаган)':D.n+', патронаж ҳамшира');qat('Поликлиника:',D.op+'-сон оилавий поликлиника');qat('Сана:',sn(D.kun)+(test?' (1 кунлик тест)':''));
  qat('GPS:',n?`${soat(n.a)} да ёқилган, ${soat(n.b)} гача, жами ${muddat(n.m)} ёниқ, ${n.uz} марта узилган`:'маълумот йўқ');
  const[ma,mt]=masofa(l);qat('Йўли:',`${uz(ma)} ${D.sf&&D.sf.o!=null?'аниқ ':''}ёзилган${mt>=30?`, ${uz(mt)} оралиқда GPS узилган (узуқ чизиқ: қайси йўлдан юргани номаълум)`:''}`);if(sifat()){c.font='19px '+F;y=yoz(c,sifat(),X,y,K2,27,2)}
  y+=2;await harita(c,X,y,K2,440,l,T);y+=476;
  c.fillStyle='#111';c.font='bold 23px '+F;c.fillText('Узоқ тўхтаган жойлари (20 дақиқадан кўп):',X,y);y+=31;c.font='21px '+F;
  if(!T.length){c.fillText('Йўқ.',X,y);y+=28}
  T.slice(0,8).forEach((t,i)=>{c.fillText(`${i+1}. ${soat(t.a*1e3)}–${soat(t.b*1e3)}, ${muddat(Math.round((t.b-t.a)/60))}${t.op?', '+opnom(t.op):''}`,X,y);y+=28});if(T.length>8){c.fillText(`Яна ${T.length-8} та жой бор.`,X,y);y+=28}
  const chiziq=m=>{c.strokeStyle='#777';c.lineWidth=1.5;for(let i=0;i<m;i++){y+=38;c.beginPath();c.moveTo(X,y);c.lineTo(w-X,y);c.stroke()}};
  y+=12;c.font='bold 23px '+F;c.fillText('Аниқланган ҳолат:',X,y);if(sabab){c.font='22px '+F;y=yoz(c,sabab,X,y+31,K2,29,4)-20}else chiziq(2);
  y+=40;c.font='bold 23px '+F;c.fillText('Ходимнинг тушунтириши:',X,y);chiziq(3);
  /* имзолар доим саҳифа пастида */
  y=Math.max(y+46,h-262);c.font='22px '+F;['Ходим','Мудир (мудира)','Далолатнома тузган'].forEach(t=>{c.fillText(t+':',X,y);c.fillText('________________________  /  ______________________________',X+260,y);y+=42});
  c.fillText('Тузилган сана: «____» ________________ 20____ й.',X,y);y+=38;
  c.font='17px '+F;c.fillStyle='#555';yoz(c,'Эслатма: GPS телефоннинг жойини кўрсатади. Узилиш телефон ўчиши ёки интернет йўқлигидан ҳам бўлиши мумкин. Якуний хулоса ходимнинг ёзма тушунтиришидан кейин чиқарилади.',X,y,K2,23);
  if(test){c.save();c.translate(w/2,h/2+330);c.rotate(-.45);c.textAlign='center';c.fillStyle='rgba(181,47,41,.13)';c.font='bold 150px '+F;c.fillText('НАМУНА',0,0);c.font='bold 48px '+F;c.fillText('жазога асос эмас',0,70);c.restore()}
  return k}
const b=document.createElement('div');b.hidden=true;b.style.cssText='margin-top:8px';b.innerHTML='<button id="dq">📄 Далолатнома қилиб сақлаш</button><div id="df" hidden><textarea id="ds" maxlength="400" rows="3" aria-label="Аниқланган ҳолат" placeholder="Аниқланган ҳолат (ихтиёрий): нима бузилган?" style="width:100%;font:inherit;border:2px solid #13294a44;border-radius:12px;padding:8px;margin:6px 0"></textarea><button id="dy" style="background:#13294a;color:#fff">PDF қилиб ботга юбориш</button></div><p id="dh" role="status" style="margin:6px 0 0"></p>';
$('t').append(b);const el=i=>b.querySelector('#'+i);
window.dalolatBet=bet;
/* тугма фақат йўл маълумоти бор кунда чиқади */
let ruxsat=false;const kor=()=>{b.hidden=!(ruxsat&&D&&D.st=='bor'&&D.oy)};setInterval(kor,700);
el('dq').onclick=()=>{el('df').hidden=!el('df').hidden};$('k').addEventListener('change',()=>{el('dh').textContent=''});
el('dy').onclick=async()=>{const t=el('dy'),x=D;t.disabled=true;el('dh').textContent='Тайёрланяпти…';
  try{const s=el('ds').value.trim(),r=await so({act:'och',k:K,kun:x.kun,sabab:s}),k=await bet(r.id,r.test,s);await so({act:'yubor',id:r.id,w:k.width,h:k.height,img:k.toDataURL('image/jpeg',.88).split(',')[1]});el('dh').textContent='✅ PDF бот чатингизга юборилди.';el('df').hidden=true;el('ds').value=''}
  catch(e){el('dh').textContent='❌ '+e.message}t.disabled=false};
so({act:'men'}).then(()=>{ruxsat=true;kor()}).catch(()=>{});
})();

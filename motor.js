/* 3A1B hesap motoru: terminaldeki screen.py, data.py, calc.py ve virman.py hesaplarının telefondaki karşılığı.
   Ekranla ilgisi yoktur; aynı veriyle terminalle aynı sonucu vermesi gerekir. */
const Motor=(()=>{
const OZEL=new Set(['FARK','KVP']),METRIK=['F/K','PD/DD','FD/FAVÖK'];
const top=a=>{let s=0;for(const v of a)s+=v;return s},ort=a=>top(a)/a.length,enb=a=>{let m=-Infinity;for(const v of a)if(v>m)m=v;return m},enk=a=>{let m=Infinity;for(const v of a)if(v<m)m=v;return m};
const medyan=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length>>1;return s.length%2?s[n]:(s[n-1]+s[n])/2};
const yuvarla=x=>{const f=Math.floor(x),d=x-f;return d<.5?f:d>.5?f+1:f%2?f+1:f};          // Python round: yarımda çifte
/* ---------- paket ---------- */
const ac=buf=>{const u=new Uint8Array(buf),n=new DataView(buf).getUint32(0,true),P=JSON.parse(new TextDecoder().decode(u.subarray(4,4+n))),taban=4+n,bellek=new Map();
 P.oku=y=>{let a=bellek.get(y);if(a)return a;const[o,c,t]=y,w=t==='d'?8:4,b=new Uint8Array(c*w),s=u.subarray(taban+o,taban+o+c*w);for(let k=0;k<w;k++)for(let i=0,j=k*c;i<c;i++)b[i*w+k]=s[j+i];a=new(t==='d'?Float64Array:t==='f'?Float32Array:Int32Array)(b.buffer);if(t==='f')a=Float64Array.from(a,x=>{if(!x)return 0;const q=10**(6-Math.floor(Math.log10(Math.abs(x))));return Math.round(x*q)/q});bellek.set(y,a);return a};P.koy=a=>{const y=[];bellek.set(y,a);return y};
 P.G=P.gunler.length;P.eslesme??=[];for(const[t,h]of Object.entries(P.hisse))h.kod=t;for(const e of Object.values(P.endeks))e.harita=()=>e._m??=new Map([...P.oku(e.g)].map((g,i)=>[g,P.oku(e.k)[i]]));return P};
/* kurumların [i0,i1] aralığındaki neti: [[kurum no, net]] ; tur 'A' AKD, 'T' takas */
const netler=(P,h,tur,i0,i1)=>{const v=P.oku(h[tur]);return h[tur+'k'].map((k,s)=>{let t=0;for(let i=i0;i<=i1;i++)t+=v[s*P.G+i];return[k,t]})};
const gunluk=(P,h,tur,k)=>{const s=h[tur+'k'].indexOf(k);return s<0?null:P.oku(h[tur]).subarray(s*P.G,(s+1)*P.G)};
/* terminaldeki AKD/Takas listesi */
const liste=(P,h,tur,i0,i1)=>{const n=netler(P,h,tur,i0,i1),v=P.oku(h.v),yan=y=>{const l=n.filter(r=>r[1]*y>.5).map(r=>[r[0],r[1]*y]).sort((a,b)=>b[1]-a[1]),t=top(l.map(r=>r[1]));return l.map(([k,a])=>{let lot=0,para=0;if(tur==='A'){const g=gunluk(P,h,'A',k);for(let i=i0;i<=i1;i++)if(g[i]*y>0&&v[i]){lot+=Math.abs(g[i]);para+=Math.abs(g[i])*v[i]}}return{k,ad:P.kurum[k],lot:a,pay:100*a/t,mal:lot?para/lot:null}})};return{al:yan(1),sat:yan(-1)}};
const birikim=(P,h,tur,k,i0,i1)=>{const g=gunluk(P,h,tur,k);let t=0;const o=[];for(let i=i0;i<=i1;i++){t+=g?g[i]:0;o.push(h[tur+'g'][i]==='1'?t:null)}return o};
/* ---------- virman ---------- */
const kombin=function*(p,n){for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++)if(n===2)yield[p[a],p[b]];else for(let c=b+1;c<p.length;c++)yield[p[a],p[b],p[c]]};
const buyukten=m=>[...m.keys()].sort((a,b)=>m.get(b)-m.get(a));
const eslestir=fark=>{const ver=new Map,al=new Map,out=[];for(const[k,v]of fark){if(v<=-100)ver.set(k,-v);else if(v>=100)al.set(k,v)}
 const bol=()=>{for(const[n,s]of[[2,0],[3,1]])for(const[bir,cok,veren]of[[ver,al,1],[al,ver,0]])for(const k of buyukten(bir)){const t=bir.get(k)||0;if(t<1000||cok.size<n)continue;const pay=Math.max(1,.001*t);let bul=null;for(const c of kombin(buyukten(cok).slice(0,20),n)){let x=0;for(const m of c)x+=cok.get(m);if(Math.abs(x-t)<=pay){bul=c;break}}if(bul){bir.delete(k);for(const m of bul){const l=cok.get(m);cok.delete(m);out.push(veren?[k,m,l,s]:[m,k,l,s])}}}};
 for(const[s,sinir]of[[0,.005],[1,.05]]){if(s)bol();for(const g of buyukten(ver)){if(!ver.has(g)||!al.size)continue;const v=ver.get(g);let t=null,e=Infinity;for(const[k,x]of al){const d=Math.abs(x-v);if(d<e){e=d;t=k}}if(e<=Math.max(1,sinir*v)){out.push([g,t,Math.min(v,al.get(t)),s]);ver.delete(g);al.delete(t)}}}
 const eb=m=>{let k=null,e=-1;for(const[a,b]of m)if(b>e){e=b;k=a}return k};
 while(ver.size&&al.size){const g=eb(ver),t=eb(al),l=Math.min(ver.get(g),al.get(t));out.push([g,t,l,2]);for(const[m,k]of[[ver,g],[al,t]]){m.set(k,m.get(k)-l);if(m.get(k)<100)m.delete(k)}}return out};
const virman=(P,h,i0,i1)=>{const bir=new Map(P.birlikte),gun=new Map,oku=(tur,s)=>{const v=P.oku(h[tur]);h[tur+'k'].forEach((k,j)=>{for(let i=i0;i<=i1;i++){const x=v[j*P.G+i];if(!x)continue;const d=bir.get(i)??i;if(!gun.has(d))gun.set(d,[new Map,new Map]);const m=gun.get(d)[s];m.set(k,(m.get(k)||0)+x)}})};oku('T',0);oku('A',1);
 const A=new Map,T=new Map,cift=new Map,ekle=(m,k,v)=>m.set(k,(m.get(k)||0)+v);let kul=0,atl=0;
 for(const[,[t,a]]of[...gun].sort((x,y)=>x[0]-y[0])){if(!a.size)continue;let b=0,n=0;for(const v of t.values()){b+=Math.abs(v);n+=v}if(!b||Math.abs(n)>Math.max(100,.02*b)){atl++;continue}kul++;const f=new Map;for(const[k,v]of t){ekle(T,k,v);ekle(f,k,v)}for(const[k,v]of a){ekle(A,k,v);ekle(f,k,-v)}for(const k of[...f.keys()])if(OZEL.has(P.kurum[k].toUpperCase()))f.delete(k);
  for(const[g,to,l,s]of eslestir(f)){const c=g+'>'+to,p=cift.get(c)||{g,to,lot:0,tam:0,yakin:0,gun:0,_s:0};p.lot+=l;if(s===0)p.tam+=l;if(s===1)p.yakin+=l;if(p._s!==kul){p._s=kul;p.gun++}cift.set(c,p)}}
 const sak=new Set(P.saklama),kurum=[];for(const k of new Set([...A.keys(),...T.keys()])){const a=A.get(k)||0,t=T.get(k)||0,d=t-a;if(OZEL.has(P.kurum[k].toUpperCase())||Math.abs(d)<100)continue;const c=sak.has(k);kurum.push({k,ad:P.kurum[k],akd:a,takas:t,fark:d,sak:c,not:c?(d<0?'Saklama hesabından lot çıkmış':'Saklama hesabına lot girmiş'):d<0?(a>0?'Aldığı lot başka hesaba geçmiş olabilir':'Takasından lot aktarılmış olabilir'):a<0?'Sattığı lot başka hesaptan çıkmış olabilir':'Takasına lot aktarılmış olabilir'})}
 kurum.sort((x,y)=>Math.abs(y.fark)-Math.abs(x.fark));
 const c=[...cift.values()].map(p=>({ver:P.kurum[p.g],al:P.kurum[p.to],lot:p.lot,gun:p.gun,sak:sak.has(p.g)||sak.has(p.to),guven:p.tam>=.6*p.lot?'Yüksek':p.tam+p.yakin>=.4*p.lot||p.gun>=5?'Orta':'Düşük'})).sort((x,y)=>x.sak-y.sak||y.lot-x.lot);return{kurum,cift:c,kul,atl}};
/* ---------- göstergeler ---------- */
const ema=(v,n)=>{const o=Array(v.length).fill(null);if(v.length<n)return o;let e=0;for(let i=0;i<n;i++)e+=v[i];e/=n;o[n-1]=e;const a=2/(n+1);for(let i=n;i<v.length;i++)o[i]=e=a*v[i]+(1-a)*e;return o};
const rsi=(v,n=14)=>{if(v.length<=n)return null;let g=0,l=0;for(let i=1;i<=n;i++){const d=v[i]-v[i-1];if(d>0)g+=d;else l-=d}g/=n;l/=n;for(let i=n+1;i<v.length;i++){const d=v[i]-v[i-1];g=(g*(n-1)+Math.max(d,0))/n;l=(l*(n-1)+Math.max(-d,0))/n}return!g&&!l?50:!l?100:100-100/(1+g/l)};
const kesti=(f,s,n)=>{const L=f.length;if(f[L-1]==null||s[L-1]==null||f[L-1]<=s[L-1])return false;for(let i=L-1;i>Math.max(0,L-1-n);i--)if(f[i-1]!=null&&s[i-1]!=null&&f[i-1]<=s[i-1]&&f[i]>s[i])return true;return false};
const macd=v=>{const f=ema(v,12),s=ema(v,26),l=f.map((x,i)=>x!=null&&s[i]!=null?x-s[i]:null);let b=l.findIndex(x=>x!=null);if(b<0)b=l.length;return[l,[...Array(b).fill(null),...ema(l.slice(b),9)]]};
const donemler=t=>{const v=[...new Set(String(t).trim().split(/[;,\s]+/).map(Number))];if(!v.length||v.some(x=>!Number.isInteger(x)||x<1||x>5000))throw new Error('EMA hedeflerini virgülle ayırarak yazın, örneğin 9,20,50.');return v};
const oran=(fiy,pay,r)=>{if(!pay||!r)return[null,null,null];const c=fiy*pay,[,k,o,b,f]=r,fd=b!=null?c+b:null;return[k>0?c/k:null,o>0?c/o:null,fd>0&&f>0?fd/f:null]};
const sagdan=(l,g)=>{let i=-1;for(let j=0;j<l.length;j++)if(l[j][0]<=g)i=j;return i};
const carpan=(m,g,f)=>{const i=sagdan(m.rapor,g);if(!m.pay.length||i<0||!f)return[null,null,null];return oran(f,m.pay[Math.max(0,sagdan(m.pay,g))][1],m.rapor[i])};
const gunAy=o=>{const d=new Date(Date.UTC(1970,0,1)+(o-719163)*864e5);return d.getUTCFullYear()*12+d.getUTCMonth()+1};
/* ---------- birleşik tarama ---------- */
const KURUMLU=['collect','takas','leader','accel','below','streak','sudden','sector_pref'];
const varsayilan=P=>{const o={days:20,broker:''};for(const[,g]of P.kosul)for(const[,,p]of g)for(const[k,,d]of p)o[k]=d;return o};
/* hissenin i. işlem gününe kadarki hali; karne geçmiş bir günü bununla tarar */
const kes=(P,h,gun)=>{const g=P.oku(h.g);let n=g.length;while(n&&g[n-1]>gun)n--;const o={n};for(const a of['g','k','y','d','h','ham','l']){const v=P.oku(h[a]);o[a]=n===v.length?v:v.subarray(0,n)}
 let an=null;for(const x of h.m.an)if(x[0]<=gun)an=x;o.ceyrek=an?.[1]??[[],[],[]];o.buyume=an?.[2]??[null,null];o.roe=an?.[3];o.sektor=an?.[4];o.dol=h.m.dol.filter(r=>r[0]<=gun);return o};
const teknik=(P,F,p,h,c)=>{const{k:ks,y:yk,d:ds,h:hc,g,ham}=c,n=ks.length,son=ks[n-1],K=()=>c._k??=Array.from(ks);
 const N=k=>Math.trunc(p[k]),vd=N('vol_days'),i={fiyat:ham[n-1],deg:n>1?(son/ks[n-2]-1)*100:null,rsi:rsi(ks.subarray(Math.max(0,n-300)))},tb=hc.subarray(Math.max(0,n-1-vd),n-1);i.hac=tb.length===vd&&top(tb)?hc[n-1]/ort(tb):null;
 const zir=d=>enb(ks.subarray(n-d-1,n-1)),dip=d=>enk(ks.subarray(n-d-1,n-1));
 if(F.has('ema_cross')){const s=ema(K(),N('ema_short')),L=donemler(p.ema_targets).map(t=>ema(K(),t)),u=s.map((_,j)=>L.some(l=>l[j]==null)?null:Math.max(...L.map(l=>l[j])));if(!kesti(s,u,N('ema_within')))return null}
 if(F.has('above')){const v=ema(K(),N('above_n'))[n-1];if(v==null||son<=v)return null}
 if(F.has('volume')&&!(i.hac!=null&&i.hac>=p.vol_ratio))return null;
 if(F.has('min_volume')&&hc[n-1]<p.min_mn*1e6)return null;
 if(F.has('rsi')&&!(i.rsi!=null&&p.rsi_low<=i.rsi&&i.rsi<=p.rsi_high))return null;
 if(F.has('macd')){const[l,s]=macd(Array.from(ks.subarray(Math.max(0,n-300))));if(!kesti(l,s,N('macd_within')))return null}
 if(F.has('breakout')){const d=N('break_days');if(n<=d||son<=zir(d))return null}
 for(const[f,kod,k]of[['usd_break','USDTRY','usd_days'],['comp_break','XU100','comp_days']])if(F.has(f)){const m=P.endeks[kod]?.harita(),d=N(k);if(!m?.has(g[n-1]))return null;const v=[];for(let j=0;j<n;j++)if(m.has(g[j]))v.push(ks[j]/m.get(g[j]));if(!(v.length>d&&v.at(-1)>enb(v.slice(-d-1,-1))))return null}
 if(F.has('idx_break_follow')){const e=P.endeks[p.ibf_idx_code],d=N('ibf_idx_days'),w=N('ibf_within'),ds2=N('ibf_stock_days'),art=p.ibf_dir==='Artan';if(!e)return null;const v=P.oku(e.k);let L=sagdan([...P.oku(e.g)].map(x=>[x]),g[n-1])+1,ok=false;if(L<=d)return null;for(let j=L-1;j>Math.max(0,L-1-w)&&!ok;j--){if(j<d)continue;const o=v.subarray(j-d,j);ok=art?v[j]>enb(o):v[j]<enk(o)}if(!ok||n<=ds2||(art?son<=zir(ds2):son>=dip(ds2)))return null}
 if(F.has('near_low')){const d=N('low_days');if(n<d||son>enk(ks.subarray(n-d))*(1+p.low_pct/100))return null}
 if(F.has('change')){const d=N('chg_days');if(n<=d)return null;const x=(son/ks[n-1-d]-1)*100;if(!(p.chg_low<=x&&x<=p.chg_high))return null}
 if(F.has('idx_strong')){const d=N('idx_days'),m=P.endeks[p.idx_code]?.harita();if(n<=d||!m?.has(g[n-1])||!m.get(g[n-1-d]))return null;if(son/ks[n-1-d]<=m.get(g[n-1])/m.get(g[n-1-d]))return null}
 if(F.has('year_high')&&son<enb(yk.subarray(Math.max(0,n-252)))*(1-p.yh_pct/100))return null;
 if(F.has('year_low')&&son>enk(ds.subarray(Math.max(0,n-252)))*(1+p.yl_pct/100))return null;
 if(F.has('vwap_dev')){const j=P.gunler.indexOf(g[n-1]),v=j<0?0:P.oku(h.v)[j];if(!v)return null;const x=(son/v-1)*100;if(p.vwap_dir==='Artan'?!(x>=p.vwap_min):!(x<=-p.vwap_min))return null}
 if(F.has('liquidity')){const d=N('liq_days');if(n<d||ort(hc.subarray(n-d))<p.liq_mn*1e6)return null}
 if(F.has('squeeze_break')){const d=N('sq_days'),b=j=>{if(j<d-1)return null;const w=ks.subarray(j-d+1,j+1),m=ort(w);let s=0;for(const x of w)s+=(x-m)**2;s=Math.sqrt(s/d);return[m,m+p.sq_k*s,m-p.sq_k*s]};let ok=false;for(let j=n-1;j>Math.max(0,n-1-N('sq_within'))&&!ok;j--){const o=b(j-1),u=b(j);ok=!!o&&!!u&&100*(o[1]-o[2])/o[0]<=p.sq_pct&&ks[j]>u[1]}if(!ok)return null}
 if(F.has('pv_diverge')){const d=N('pv_days');if(n<=2*d)return null;const x=son/ks[n-1-d]-1,o=ort(hc.subarray(n-2*d,n-d)),s=ort(hc.subarray(n-d));if(!o||(x>0)===(s>=o))return null}
 if(F.has('beta')){const m=P.endeks.XU100?.harita(),X=[],Y=[];for(let j=Math.max(1,n-N('beta_days'));j<n;j++){const a=m?.get(g[j]),b=m?.get(g[j-1]);if(a&&b){X.push(ks[j]/ks[j-1]-1);Y.push(a/b-1)}}if(X.length<10)return null;const mx=ort(X),my=ort(Y);let vy=0,cv=0;X.forEach((x,j)=>{vy+=(Y[j]-my)**2;cv+=(x-mx)*(Y[j]-my)});if(!vy||!(p.beta_min<=cv/vy&&cv/vy<=p.beta_max))return null}
 return i};
const temel=(P,F,p,h,i,c)=>{const m=h.m,{g,ham}=c,n=g.length,gun=g[n-1];[i.fk,i.pddd,i.fdf]=carpan(m,gun,ham[n-1]);
 for(const[f,a]of[['pe','fk'],['pb','pddd'],['ev','fdf']])if(F.has(f)&&!(i[a]!=null&&i[a]<=p[f+'_max']))return false;
 if(F.has('discount')){const k=METRIK.indexOf(p.disc_metric),v=[];for(let j=Math.max(0,n-250);j<n;j++)v.push(carpan(m,g[j],ham[j])[k]);const b=v.filter(x=>x!=null);if(b.length<60||v.at(-1)==null||v.at(-1)>=medyan(b))return false}
 for(const[f,k]of[['pe',0],['pb',1],['ev',2]])if(F.has(f+'_trend')){const d=Math.trunc(p[f+'_days']);if(n<=d)return false;const a=carpan(m,g[n-1-d],ham[n-1-d])[k],b=carpan(m,gun,ham[n-1])[k];if(a==null||b==null)return false;const dg=(b/a-1)*100,s=Math.max(p[f+'_chg'],1e-9);if(p[f+'_dir']==='Artan'?dg<s:dg>-s)return false}
 for(const[f,j,o]of[['sales_trend',0,'st'],['ebitda_trend',1,'eb'],['profit_trend',2,'np']])if(F.has(f)){const a=Math.trunc(p[o+'_n']),v=c.ceyrek[j].slice(-a-1);if(v.length<=a||v.includes(null))return false;const art=p[o+'_dir']==='Artan';for(let q=1;q<v.length;q++)if(art?!(v[q]>v[q-1]):!(v[q]<v[q-1]))return false}
 if(F.has('sales')&&!(c.buyume[0]!=null&&c.buyume[0]>=p.sales_min))return false;if(F.has('earn')&&!(c.buyume[1]!=null&&c.buyume[1]>=p.earn_min))return false;
 if(F.has('profit')||F.has('cash')||F.has('health')){const j=sagdan(m.rapor,gun);if(j<0)return false;const[,k,,b,f]=m.rapor[j];if(F.has('profit')&&!(k>0))return false;if(F.has('cash')&&!(b!=null&&b<0))return false;if(F.has('health')&&(b==null||f==null||f<=0||b/f>p.health_max))return false}
 return!(F.has('roe')&&!(c.roe!=null&&c.roe>=p.roe_min))};
const dolPuan=(P,d,ay)=>{if(!d.length)return null;const s=d.at(-1),t=gunAy(s[0])-ay,e=d.findLast(r=>gunAy(r[0])===t);return e&&(e[0]>=P.yontem)===(s[0]>=P.yontem)?s[2]-e[2]:null};
const pay=(N,b)=>{const t=N.get(b);if(!t)return null;let y=0;for(const v of N.values())if(v*t>0)y+=v;return 100*t/y*(t>0?1:-1)};
const ilk5=a=>{const v=a.filter(x=>x>0).sort((x,y)=>y-x);return v.length?100*top(v.slice(0,5))/top(v):null};
/* B: taranan işlem günü (boşsa son gün); gec: o gün takası henüz gelmemiş sayılacak gün */
const tara=(P,flags,ayar,B=P.G-1,gec=0)=>{const F=new Set(flags),p={...varsayilan(P),...ayar};if(!F.size)throw new Error('En az bir koşul seçin.');
 const G=B+1,tS=B-gec,gs=Math.min(G,Math.max(1,Math.trunc(p.days))),i0=G-gs,ist=p.broker?P.kurum.indexOf(p.broker):-1;if(p.broker&&ist<0)throw new Error('Kurum bulunamadı.');if(F.has('sector_pref')&&ist<0)throw new Error('“Kurum sektör tercihi” için bir kurum seçin.');
 const H=Object.values(P.hisse).sort((a,b)=>a.kod<b.kod?-1:1),yari=i0+(gs>>1),son=P.gunler[B],C=new Map;let ref=0;for(const h of H){const c=kes(P,h,son);C.set(h,c);if(c.n&&c.g[c.n-1]>ref)ref=c.g[c.n-1]}
 let ortSek=null;if(F.has('sector_value')){const k=METRIK.indexOf(p.sv_metric),m=new Map;for(const h of H){const c=C.get(h),n=c.n-1;if(n<0||c.g[n]!==ref)continue;c.sv=carpan(h.m,ref,c.ham[n])[k];if(c.sektor&&c.sv!=null)(m.get(c.sektor)??m.set(c.sektor,[]).get(c.sektor)).push(c.sv)}ortSek=new Map([...m].filter(x=>x[1].length>=3).map(([a,v])=>[a,medyan(v)]))}
 let sekt=null;if(F.has('sector_pref')){const m=new Map;for(const h of H){const g=gunluk(P,h,'A',ist);const s=C.get(h).sektor;if(!g||!s)continue;m.set(s,(m.get(s)||0)+top(g.subarray(i0,G)))}sekt=new Set([...m].sort((a,b)=>b[1]-a[1]).slice(0,Math.max(1,Math.trunc(p.sp_top))).filter(x=>x[1]>0).map(x=>x[0]))}
 let esik=null;const dg=h=>{const v=C.get(h).k,d=Math.trunc(p.res_days);return v.length>d?(v[v.length-1]/v[v.length-1-d]-1)*100:null};if(F.has('resilient')){const v=H.map(dg).filter(x=>x!=null).sort((a,b)=>b-a);esik=v.length?v[Math.max(1,yuvarla(v.length*p.res_pct/100))-1]:Infinity}
 let b0=0,b1=-1;if(F.has('sudden')){const ilk=P.gunler[i0],s=son-ilk+1,a=ilk-s*Math.trunc(p.sud_base_mult);b1=i0-1;b0=P.gunler.findIndex(g=>g>=a)}
 const seri=f=>{let e=0,s=0;for(let i=i0;i<G;i++){s=f(i)?s+1:0;if(s>e)e=s}return e},kur=KURUMLU.some(k=>F.has(k)),out=[];
 for(const h of H){const c=C.get(h);if(!c.n||c.g[c.n-1]!==ref)continue;const i=teknik(P,F,p,h,c);if(!i)continue;if(esik!=null){const d=dg(h);if(d==null||d<esik)continue}
  const d=c.dol,puan=dolPuan(P,d,Math.trunc(p.ff_months));if(F.has('float_trend')){const s=Math.max(p.ff_points,1e-9);if(puan==null||(p.ff_dir==='Artan'?puan<s:puan>-s))continue}
  if(F.has('turnover')){const l=c.l,q=Math.trunc(p.to_days);if(l.length<q||!d.length||!d.at(-1)[1]||100*ort(l.subarray(l.length-q))/d.at(-1)[1]<p.to_min)continue}
  if(ortSek){const m=ortSek.get(c.sektor);if(m==null||!c.sv)continue;const f=100*(c.sv/m-1);if(p.sv_dir==='Azalan'?!(f<=-p.sv_pct):!(f>=p.sv_pct))continue}
  if(F.has('div_yield')){const t=top(h.m.temettu.filter(r=>r[0]>=son-370&&r[0]<=son).map(r=>r[1]));if(!(i.fiyat&&100*t/i.fiyat>=p.dy_min))continue}
  if(sekt&&!sekt.has(c.sektor))continue;
  const L=netler(P,h,'A',i0,B).filter(r=>!OZEL.has(P.kurum[r[0]].toUpperCase())),N=new Map(L),T=new Map(netler(P,h,'T',i0,tS)),deg=[...N.values()];
  if(F.has('concentr')&&!((ilk5(deg)||0)>=p.top_min))continue;if(F.has('stronger')){const a=ilk5(deg),s=ilk5(deg.map(x=>-x));if(a==null||s==null||a-s<p.edge)continue}
  let sec=-1;for(const[b,net]of[...L].sort((x,y)=>y[1]-x[1])){if(net<=0)break;if(ist>=0&&b!==ist)continue;const q=gunluk(P,h,'A',b),tk=()=>gunluk(P,h,'T',b)||new Int32Array(G);
   if(F.has('collect')){let x=0;for(let j=i0;j<G;j++)x+=q[j]>0;if(x<gs*p.pos/100)continue}if(F.has('takas')&&!((T.get(b)||0)>0))continue;if(F.has('leader')&&!((pay(N,b)||0)>=p.leader_min))continue;
   if(F.has('accel')&&!(gs>1&&top(q.subarray(yari,G))>top(q.subarray(i0,yari))))continue;if(F.has('sudden')&&!(net>=p.sud_min&&top(q.subarray(b0,b1+1))<=0))continue;
   if(F.has('streak')){const t=tk(),s=p.streak_kind;if(seri(s==='AKD'?j=>q[j]>0:s==='Takas'?j=>j<=tS&&t[j]>0:j=>j<=tS&&q[j]>0&&t[j]>0)<p.streak_n)continue}
   if(F.has('below')){const v=P.oku(h.v);let l=0,m=0,ek=false;for(let j=i0;j<G;j++)if(q[j]>0){if(!v[j]){ek=true;break}l+=q[j];m+=q[j]*v[j]}if(!l||ek||i.fiyat>m/l*(1-p.below_pct/100))continue}
   sec=b;break}
  if((kur||ist>=0)&&sec<0)continue;if(sec<0&&L.length){const e=L.reduce((a,b)=>b[1]>a[1]?b:a);if(e[1]>0)sec=e[0]}
  if(!temel(P,F,p,h,i,c))continue;out.push({t:h.kod,...i,kurum:sec<0?'':P.kurum[sec],akd:sec<0?null:N.get(sec),takas:sec<0?null:T.get(sec)??null,pay:sec<0?null:pay(N,sec),ilk5:ilk5(deg),dol:d.length?d.at(-1)[2]:null,puan})}
 return out};
/* ---------- telefondan gelen günlük dosyayı pakete ekler (programdaki import_data ile aynı kurallar) ---------- */
const ekUygula=(P,E)=>{const HL=P.hisse,ust=(d,g)=>{let i=enAz(d,g);return[i,d[i]===g]},kap=new Set(E.sermaye.map(r=>r[0]+r[1]+r[2]));P.sermaye=[...E.sermaye,...P.sermaye.filter(r=>!kap.has(r[0]+r[1]+r[2]))].sort((a,b)=>b[1]-a[1]);
 for(const r of E.sermaye)if(r[2]==='TEMETTU'&&r[6]>0&&HL[r[0]]){const m=HL[r[0]].m;m.temettu=[...m.temettu.filter(x=>x[0]!==r[1]),[r[1],r[6]]].sort((a,b)=>a[0]-b[0])}
 /* yeni işlem günleri: bütün kurum dizilerine sütun açılır */
 for(const[t,a]of Object.entries(E.eslesme)){const i=P.eslesme.findIndex(x=>x[0]===+t);if(i<0)P.eslesme.push([+t,a])}const es=new Map(P.eslesme),yeni=[...new Set(Object.keys(E.akd).map(Number))].filter(g=>!P.gunler.includes(g)&&g>P.gunler.at(-1)).sort((a,b)=>a-b),G0=P.G,G=G0+yeni.length;
 if(yeni.length){P.gunler=[...P.gunler,...yeni];P.G=G;for(const h of Object.values(HL)){for(const t of['A','T']){const v=P.oku(h[t]),k=h[t+'k'].length,o=new Float64Array(k*G);for(let s=0;s<k;s++)o.set(v.subarray(s*G0,(s+1)*G0),s*G);h[t]=P.koy(o);h[t+'g']+='0'.repeat(yeni.length);h[t+'c']+='0'.repeat(yeni.length)}const v=new Float64Array(G);v.set(P.oku(h.v));h.v=P.koy(v)}}
 const kno=new Map(P.kurum.map((a,i)=>[a,i])),no=a=>{let k=kno.get(a);if(k==null){k=P.kurum.length;P.kurum.push(a);kno.set(a,k)}return k},isle=(t,gun,hs)=>{const i=P.gunler.indexOf(gun);if(i<0)return;for(const[kod,l]of Object.entries(hs)){const h=HL[kod];if(!h)continue;let v=P.oku(h[t]);const ks=h[t+'k'],n0=ks.length;for(let s=0;s<n0;s++)v[s*G+i]=0;for(const[a]of l){const k=no(a);if(!ks.includes(k))ks.push(k)}if(ks.length>n0){const o=new Float64Array(ks.length*G);o.set(v);v=o}for(const[a,x]of l)v[ks.indexOf(no(a))*G+i]+=x;h[t]=P.koy(v);for(const q of['g','c'])h[t+q]=h[t+q].slice(0,i)+'1'+h[t+q].slice(i+1)}};
 for(const[g,hs]of Object.entries(E.akd))isle('A',+g,hs);const bos=[];for(const[g,hs]of Object.entries(E.takas))es.has(+g)?isle('T',es.get(+g),hs):bos.push(+g);
 for(const[kod,l]of Object.entries(E.vwap)){const h=HL[kod];if(!h)continue;const v=P.oku(h.v);for(const[g,x]of l){const i=P.gunler.indexOf(g);if(i>=0)v[i]=x}}
 for(const[kod,l]of Object.entries(E.pay||{})){const m=HL[kod]?.m;if(m)for(const r of l){const[i,var_]=ust(m.pay.map(x=>x[0]),r[0]);m.pay.splice(i,var_?1:0,r)}}
 const KL=['g','a','y','d','k','h','ham','l'];for(const[kod,l]of Object.entries(E.fiyat)){const h=HL[kod];if(!h)continue;const D=KL.map(k=>Array.from(P.oku(h[k]))),ilk=D[0][0],duz=D[0].at(-1);
  for(const[g,o,y,d,c,ao,ay,ad,ac,hc,lt]of [...l].sort((a,b)=>a[0]-b[0])){if(g<ilk)continue;const[i,var_]=ust(D[0],g);let f=[ao,ay,ad,ac];
   if(var_){[f[0],f[1],f[2],f[3],hc,c,lt].forEach((x,j)=>{if(x!=null&&!(j<4&&!x))D[j+1][i]=x});continue}
   if(!(ac>0)){if(!(g>duz&&o>0&&y>0&&d>0&&c>0)||P.sermaye.some(r=>r[0]===kod&&r[1]>duz&&r[1]<=g&&(r[3]>0||r[4]>0||r[6]>0||(r[7]??1)!==1)))continue;f=[o,y,d,c]}
   else if([ao,ay,ad].some(x=>x==null))continue;[g,...f,hc||0,c||0,lt||0].forEach((x,j)=>D[j].splice(i,0,x))}
  KL.forEach((k,j)=>h[k]=P.koy(Float64Array.from(D[j])));P.son=Math.max(P.son,D[0].at(-1))}
 for(const[kod,l]of Object.entries(E.endeks)){const e=P.endeks[kod]??={ad:l[0][1]||kod,g:P.koy(new Float64Array(0)),k:P.koy(new Float64Array(0)),harita:null},g=Array.from(P.oku(e.g)),k=Array.from(P.oku(e.k));for(const[x,,c]of l)if(c>0){const[i,v]=ust(g,x);g.splice(i,v?1:0,x);k.splice(i,v?1:0,c)}e.g=P.koy(Float64Array.from(g));e.k=P.koy(Float64Array.from(k));e._m=null;e.harita=()=>e._m??=new Map(g.map((x,i)=>[x,k[i]]))}
 P._ts=null;return bos};
/* ---------- tarih ekseni: AKD'de her işlem günü; takasta tek takasta birleşen günler birlikte ---------- */
const eksen=(P,kay,bit=P.G-1)=>{const ilk=new Map(P.birlikte.map(([a,b])=>[b,a])),atla=new Set(ilk.values());let son=bit;if(kay==='T'){P._ts??=Object.values(P.hisse).reduce((m,h)=>Math.max(m,h.Tc.lastIndexOf('1')),-1);son=Math.min(bit,P._ts)}const o=[];for(let i=0;i<=son;i++)if(kay!=='T')o.push([i]);else if(!atla.has(i)||i===son)o.push(ilk.has(i)?[ilk.get(i),i]:[i]);return o};
const kapsam=(h,tur,E)=>{let n=0;for(const g of E)n+=h[tur+'c'][g[g.length-1]]==='1';return n};
const dizi=(P,v,s,E)=>s<0?E.map(()=>0):E.map(g=>{let t=0;for(const i of g)t+=v[s*P.G+i];return t});
const isr=x=>x>1e-7?1:x<-1e-7?-1:0,topH=(P,E)=>[E.length?P.gunler[E[0][0]]:null,E.length?P.gunler[E.at(-1).at(-1)]:null];
const sirala=(l,f)=>{const k=new Map(l.map(r=>[r,f(r)]));return l.sort((a,b)=>{const x=k.get(a),y=k.get(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return y[i]-x[i];return 0})};
/* ---------- kurum: hisse hareketleri ---------- */
const hareket=(P,kno,kay,gs,mod,bit)=>{const E=eksen(P,kay,bit),cur=E.slice(-gs),pr=cur.length?E.slice(0,E.length-cur.length).slice(-gs):[],o=[],a={A:'akd',T:'takas'}[kay];for(const h of Object.values(P.hisse)){const r={t:h.kod},kc={},m={};
  for(const[t,ad]of[['A','akd'],['T','takas']]){const s=h[t+'k'].indexOf(kno),v=P.oku(h[t]);kc[t]=kapsam(h,t,cur);const d=dizi(P,v,s,cur);r[ad]=kc[t]?top(d):null;m[t]=d;if(t===kay){r.once=kapsam(h,t,pr)?top(dizi(P,v,s,pr)):null;r.artis=cur.length===gs&&kc[t]===gs&&pr.length===gs&&kapsam(h,t,pr)===gs?r[ad]-r.once:null}}
  const v=r[a];if(v==null||cur.length!==gs||kc[kay]!==gs)continue;const ok=mod==='al'?v>1e-7:mod==='sat'?v<-1e-7:mod==='tum'?m[kay].some(x=>x):mod==='hiz'?r.artis!=null&&r.once>1e-7&&r.artis>1e-7:mod==='don'?r.artis!=null&&r.once<-1e-7&&v>1e-7:kc.A===gs&&kc.T===gs&&r.akd>1e-7&&r.takas>1e-7;if(!ok)continue;r.fd=h.fd>0?100*v/h.fd:null;r.tg=kc.T;r.gun=m[kay].filter(x=>mod==='sat'?x<0:x>0).length;o.push(r)}
 o.sort((x,y)=>(mod==='sat'?x[a]-y[a]:mod==='hiz'||mod==='don'?y.artis-x.artis:y[a]-x[a])||(x.t<y.t?-1:1));return{l:o,gun:cur.length,aralik:topH(P,cur)}};
/* ---------- kurum: davranış profili (tutma süresi) ---------- */
const davranis=(P,kno,gs,bit=P.G-1)=>{const a=Math.max(0,bit-gs+1),l=[];for(const h of Object.values(P.hisse)){const g=gunluk(P,h,'A',kno);if(!g)continue;let al=0;for(let i=a;i<=bit;i++)if(g[i]>0)al+=g[i];if(!al)continue;const s=[];let poz=0,son=null;for(let i=a;i<=bit;i++)if(g[i]>0){poz+=g[i];son=P.gunler[i]}else if(g[i]<0){if(son!=null&&poz>=al*.1)s.push(P.gunler[i]-son);poz=0;son=null}if(s.length)l.push({t:h.kod,ort:ort(s),med:medyan(s),ep:s.length,acik:son!=null})}l.sort((x,y)=>x.ort-y.ort);return{l,ort:l.length?ort(l.map(x=>x.ort)):null,aralik:[P.gunler[a],P.gunler[bit]]}};
/* ---------- oyuncu radarı ---------- */
const sinirla=x=>Math.max(0,Math.min(1,x));
const radar=(P,gs,kay,bit)=>{const E=eksen(P,kay,bit),cur=E.slice(-gs),pr=E.length>gs?E.slice(-2*gs,-gs):[],an=E.length>=21?E.slice(-21,-1):[],l=[];let tam=0;if(cur.length!==gs)return{l,tam,gun:cur.length,aralik:topH(P,cur)};
 for(const h of Object.values(P.hisse)){const D={},kc={},ku=new Set([...h.Ak,...h.Tk]),yerel=[];for(const t of['A','T'])kc[t]=kapsam(h,t,cur);if(kc[kay]!==gs)continue;tam++;const pk={A:kapsam(h,'A',pr),T:kapsam(h,'T',pr)},gec=an.length===20&&kapsam(h,kay,an)===20,ot=kay==='A'?'T':'A',fr=h.fd,yz=(v)=>v!=null&&fr>0?v/fr*100:null;
  for(const k of ku){const V={},once={};for(const t of['A','T']){const s=h[t+'k'].indexOf(k),v=P.oku(h[t]);D[t]=[s,v];V[t]=dizi(P,v,s,cur);once[t]=pr.length===gs&&pk[t]===gs?top(dizi(P,v,s,pr)):null}const w=V[kay];if(!V.A.some(x=>x)&&!V.T.some(x=>x))continue;
   const net=top(w),akd=kc.A===gs?top(V.A):null,takas=kc.T===gs?top(V.T):null,diger=kay==='A'?takas:akd,poz=w.filter(x=>x>0),pos=poz.length,neg=w.filter(x=>x<0).length,pp=top(poz),iki=kc.A===gs&&kc.T===gs?V.A.filter((x,i)=>x>0&&V.T[i]>0).length:0,onc=once[kay],art=onc==null?null:net-onc,gap=akd!=null&&takas!=null?akd-takas:null,dn=Math.abs(akd||0)+Math.abs(takas||0);
   let skor=null;if(net>1e-7){const q=[[30,fr>0?30*sinirla(net/fr/.05):null],[25,25*pos/gs],[20,diger!=null&&fr>0?20*sinirla(diger/fr/.05):null]],y=gs>>1;let hz=null;if(y){const s=top(w.slice(-y)),o=top(w.slice(-2*y,-y)),d=Math.abs(s)+Math.abs(o);hz=d>1e-7&&s>1e-7?15*sinirla((s-o)/d):0}q.push([15,hz],[10,diger!=null?10*iki/Math.max(1,pos):null]);let a=0,b=0;for(const[x,v]of q)if(v!=null){a+=x;b+=v}skor=a?100*b/a:null}
   let ned=null,z=null;if(gec){const g=dizi(P,D[kay][1],D[kay][0],an).map(Math.abs),m=ort(g),sd=Math.sqrt(top(g.map(x=>(x-m)**2))/20),s=Math.abs(w[gs-1]);z=sd>1e-7?(s-m)/sd:null;if(s>1e-7){if(m<=1e-7){ned='Önceki 20 gün hareketi yoktu';z=null}else if(sd<=1e-7)ned=s>=2*m?'Sabit geçmişin en az 2 katı':null;else ned=z>=3&&s>=2*m?`Son gün ortalamanın ${(s/m).toFixed(1).replace('.',',')} katı`:null}}
   yerel.push({t:h.kod,k,ad:P.kurum[k],n:gs,akd,takas,net,diger,once:onc,artis:art,pos,neg,w,fd:yz(net),artfd:yz(art),enb:pp>1e-7?enb(poz)/pp*100:null,gap,gapfd:yz(gap),uym:gap!=null&&dn>1e-7?Math.abs(gap)/dn*100:null,sonn:w[gs-1],sonfd:yz(w[gs-1]),ned,z,skor})}
  for(const y of[1,-1]){const s=yerel.filter(r=>isr(r.net)===y).sort((a,b)=>Math.abs(b.net)-Math.abs(a.net)),t=top(s.map(r=>Math.abs(r.net))),u=t?top(s.slice(0,3).map(r=>Math.abs(r.net)))/t*100:0;s.forEach((r,i)=>{r.pay=Math.abs(r.net)/t*100;r.sira=i+1;r.uc=u})}
  l.push(...yerel)}return{l,tam,gun:gs,aralik:topH(P,cur)}};
const radarSuz=(l,mod,{pos=60,pay:mp=20,skor:ms=0,lot=0,kur=2,ortak=1,haric=true,iki=false,kurum=''}={})=>{const oz=r=>haric&&OZEL.has(r.ad.toUpperCase()),hv=mod==='mismatch'?l.filter(r=>!oz(r)):l.filter(r=>!oz(r)&&!(iki&&(r.diger==null||isr(r.diger)!==isr(r.net)||!isr(r.net)))),duz=(r,y)=>isr(r.net)===y&&(y===1?r.pos:r.neg)>=Math.ceil(r.n*pos/100),ob=new Map;
 if(mod==='common'){const g=new Map;for(const r of hv)if(duz(r,1)&&r.net>=lot)(g.get(r.t)??g.set(r.t,[]).get(r.t)).push(r);for(const s of g.values()){if(s.length<kur)continue;const c=s[0].w.map((_,i)=>s.filter(r=>r.w[i]>0).length>=kur),nd=c.filter(Boolean).length;if(nd<ortak)continue;const ak=s.map(r=>[r,r.w.filter((x,i)=>c[i]&&x>0).length]).filter(x=>x[1]);for(const[r,o]of ak)ob.set(r,[nd,ak.length,o])}}
 const o=[];for(const r of hv){if(kurum&&r.ad!==kurum)continue;const ol=mod==='unusual'?Math.abs(r.sonn):mod==='mismatch'?Math.max(Math.abs(r.akd||0),Math.abs(r.takas||0)):Math.abs(r.net);if(ol<lot)continue;if(['score','collect','stealth','common'].includes(mod)&&(r.skor==null||r.skor<ms))continue;
  const ok={score:()=>r.skor!=null,collect:()=>duz(r,1),dominant:()=>r.pay!=null&&r.pay>=mp,stealth:()=>duz(r,1)&&r.n>=5&&r.enb!=null&&r.enb<=35,common:()=>ob.has(r),sell:()=>duz(r,-1),accelerate:()=>r.once!=null&&r.once>1e-7&&r.net>r.once+1e-7,reverse:()=>r.once!=null&&isr(r.once)*isr(r.net)===-1,concentration:()=>r.net>1e-7&&r.sira<=3&&r.uc>=mp,mismatch:()=>r.gap!=null&&r.uym!=null&&(r.uym>=50||isr(r.akd)*isr(r.takas)===-1),unusual:()=>r.ned!=null}[mod]();if(ok)o.push(r)}
 const rk=(v,x)=>[v!=null?1:0,Math.abs(v||0),Math.abs(x||0)];return sirala(o,{score:r=>[r.skor||0,...rk(r.fd,r.net)],collect:r=>[r.skor||0,...rk(r.fd,r.net)],stealth:r=>[r.skor||0,...rk(r.fd,r.net)],dominant:r=>[r.pay,...rk(r.fd,r.net)],common:r=>[...ob.get(r),r.skor||0],sell:r=>rk(r.fd,r.net),accelerate:r=>rk(r.artfd,r.artis),reverse:r=>rk(r.artfd,r.artis),concentration:r=>[r.uc,r.pay],mismatch:r=>rk(r.gapfd,r.gap),unusual:r=>[r.z!=null?1:0,r.z||0,...rk(r.sonfd,r.sonn)]}[mod]).map(r=>ob.has(r)?{...r,ortak:ob.get(r)}:r)};
/* ---------- piyasa taraması: dn = {gün sayısı: en az pozitif gün} ---------- */
const piyasa=(P,dn,mod,{lot=0,kurum='',haric=true,bit}={})=>{const E=eksen(P,'T',bit),ds=Object.keys(dn).map(Number).sort((a,b)=>a-b),en=ds.at(-1),o=[];let uy=0;const eks=ds.filter(d=>E.length<d);if(eks.length)return{l:o,eksik:eks,uy};
 for(const h of Object.values(P.hisse)){const W=ds.map(d=>E.slice(-d)),kp=W.every((w,j)=>(mod==='akd'||kapsam(h,'T',w)===ds[j])&&(mod==='takas'||kapsam(h,'A',w)===ds[j]));if(!kp)continue;uy++;const wA=W.at(-1),vA=P.oku(h.A),vT=P.oku(h.T);
  for(const k of new Set([...h.Ak,...h.Tk])){const ad=P.kurum[k];if(haric&&OZEL.has(ad.toUpperCase())||kurum&&ad!==kurum)continue;const a=dizi(P,vA,h.Ak.indexOf(k),wA),t=dizi(P,vT,h.Tk.indexOf(k),wA),st={};let iyi=true;for(const d of ds){const x=a.slice(-d),y=t.slice(-d),s={ag:x.filter(v=>v>0).length,tg:y.filter(v=>v>0).length,akd:top(x),takas:top(y)},ap=s.ag>=dn[d]&&s.akd>0&&s.akd>=lot,tp=s.tg>=dn[d]&&s.takas>0&&s.takas>=lot;st[d]=s;if(!{combined:ap&&s.takas>0,both:ap&&tp,takas_akd:tp&&s.akd>0,akd:ap,takas:tp}[mod]){iyi=false;break}}if(iyi)o.push({t:h.kod,ad,st,...st[en]})}}
 const y=mod==='takas'||mod==='takas_akd';return{l:sirala(o,r=>[y?r.tg:r.ag,y?r.takas:r.akd,r.takas]),uy,eksik:[],aralik:topH(P,E.slice(-en))}};
/* ---------- tahta daralması, hacim patlaması ---------- */
const sonBar=(P,h,need)=>{const g=P.oku(h.g),n=g.length,a=P.son-Math.trunc(need*2.1)-10;let i=n;while(i&&g[i-1]>=a)i--;return n-i>=need?[n,P.oku(h.k),P.oku(h.h),P.oku(h.ham)[n-1]]:null};
const daralma=(P,{ort:od,olc,oran:mx,hacim})=>{const o=[];for(const h of Object.values(P.hisse)){const s=sonBar(P,h,od+olc+1);if(!s)continue;const[n,k,hc,f]=s,oh=ort(hc.subarray(n-od));if(oh<hacim*1e6)continue;const y=P.oku(h.y),d=P.oku(h.d),r=[];for(let i=n-od-olc;i<n;i++)r.push((y[i]-d[i])/k[i]*100);const a=ort(r.slice(-olc)),b=ort(r.slice(0,od));if(!b||a/b>mx/100)continue;o.push({t:h.kod,simdi:a,taban:b,oran:100*a/b,hacim:oh})}return o.sort((x,y)=>x.oran-y.oran)};
const patlama=(P,{ort:od,kat,hacim})=>{const o=[];for(const h of Object.values(P.hisse)){const s=sonBar(P,h,od+2);if(!s)continue;const[n,,hc]=s,v=hc[n-1];if(v<hacim*1e6)continue;const b=ort(hc.subarray(n-1-od,n-1));if(!b||v/b<kat)continue;o.push({t:h.kod,hacim:v,taban:b,kat:v/b})}return o.sort((x,y)=>y.kat-x.kat)};
/* ---------- sinyal karnesi ---------- */
const UFUK=[5,10,20],enAz=(g,x)=>{let a=0,b=g.length;while(a<b){const m=a+b>>1;g[m]<x?a=m+1:b=m}return a};
const haftalar=(P,a,b)=>{const o=[];let s=null;for(let i=a;i<=b;i++){const w=Math.floor((P.gunler[i]-1)/7);if(w!==s){o.push(i);s=w}}return o};
/* kaynak: [[koşullar, ayarlar], …] (birden çoksa ortak hisseler); erte=1: alış ertesi gün kapanışında ve o gün bilinen takasla */
const karneHafta=(P,kaynak,w,j,b,kom,erte)=>{const i=w[j],gun=P.gunler[i],E=P.endeks.XU100,eg=P.oku(E.g),ek=P.oku(E.k),e0=enAz(eg,gun),L=kaynak.map(([f,p])=>tara(P,f,p,i,erte?2:0).map(r=>r.t)),l=L[0].filter(t=>L.every(x=>x.includes(t))),k=kom/100,sn=[];
 for(const t of l){const h=P.hisse[t],v=P.oku(h.k),a=enAz(P.oku(h.g),gun)+erte;if(a>=v.length)continue;const s={t};for(const u of UFUK)s[u]=a+u<v.length?(v[a+u]*(1-k)/(v[a]*(1+k))-1)*100:null;sn.push(s)}
 const son=j+1<w.length?P.gunler[w[j+1]]-1:P.gunler[b],e1=enAz(eg,son),bas=ek[e0],bist={};for(const u of UFUK)bist[u]=e0+erte+u<eg.length?(ek[e0+erte+u]/ek[e0+erte]-1)*100:null;return{gun,sn,yon:bas?(ek[e1]??bas)>=bas?1:-1:0,bist}};
const karneOzet=(H,u)=>{const r=H.flatMap(w=>w.sn.map(s=>s[u])).filter(x=>x!=null);return r.length?{ort:ort(r),med:medyan(r),kaz:100*r.filter(x=>x>0).length/r.length,n:r.length,hafta:H.filter(w=>w.sn.length).length}:null};
return{ac,ekUygula,liste,birikim,virman,ema,tara,varsayilan,netler,METRIK,hareket,davranis,radar,radarSuz,piyasa,daralma,patlama,haftalar,karneHafta,karneOzet,UFUK}})();
if(typeof module!=='undefined')module.exports=Motor;

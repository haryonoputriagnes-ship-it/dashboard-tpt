{
// ---------- Data dan aturan ----------
const Y=D.years,NAT={h:D.nat.h},P=D.provs,AKHIR=Y.length-1,LKP=Y.indexOf(2025); // LKP = tahun terakhir yang datanya lengkap; sesudahnya hanya TPT total dari sebagian provinsi
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const A=D.areas.map(([n,p,k,h,e])=>({n,p,k,h,e,id:slug(n)}));
const byId=new Map(A.map(a=>[a.id,a]));
const quant=(v,q)=>{v=[...v].sort((a,b)=>a-b);const i=(v.length-1)*q,l=Math.floor(i);return v[l]+(v[Math.min(l+1,v.length-1)]-v[l])*(i-l)};
let T=AKHIR,P90,U90,G90,ada; // T = posisi tahun yang dipilih; ada = daerah yang punya data tahun itu
function hitung(i){
 if(i>LKP)hitung(LKP); // batas prioritas tetap memakai tahun lengkap terakhir
 T=i;[NAT.m,NAT.f,NAT.t]=NAT.h.map(s=>s[i]);
 for(const p of P){const h=p.v||p.h;[p.m,p.f,p.t]=h.map(s=>s[i]);p.g=p.m===null?null:+(p.f-p.m).toFixed(2)}
 for(const a of A){[a.m,a.f,a.t]=a.h.map(s=>s[i]);const e=a.e[i],ok=a.t!==null;a.g=ok&&a.m!==null?+(a.f-a.m).toFixed(2):null;a.u=ok&&e!==null?Math.round(e*a.t/(100-a.t)):null;a.ak=a.u===null?null:Math.round(e+e*a.t/(100-a.t));a.d=ok&&i&&a.h[2][i-1]!==null?+(a.t-a.h[2][i-1]).toFixed(2):null;a.r=null}
 ada=A.filter(a=>a.t!==null);
 if(i<=LKP){P90=quant(ada.map(a=>a.t),.9);U90=quant(ada.filter(a=>a.u!==null).map(a=>a.u),.9);G90=quant(ada.map(a=>Math.abs(a.g)),.9)}
 for(const a of A){const ok=a.t!==null,h=a.h[2];
  a.y=ok?(a.t>=P90?1:0)+(a.u!==null&&a.u>=U90?2:0):0;a.l=a.y?2:ok&&a.t>NAT.t?1:0;a.b=a.g!==null&&Math.abs(a.g)>=G90; // prioritas dan gap besar
  a.w=i<2||!ok?0:(h.slice(0,i+1).every((v,j)=>v!==null&&v>NAT.h[2][j])?1:0)+(h[i-1]!==null&&h[i-2]!==null&&h[i]>h[i-1]&&h[i-1]>h[i-2]&&+(h[i]-h[i-2]).toFixed(2)>=1?2:0)}
 [...ada].sort((a,b)=>b.t-a.t).forEach((a,j)=>a.r=j+1);
 P.forEach((p,j)=>{const L=ada.filter(a=>a.p===j).sort((a,b)=>b.t-a.t);p.c=L.length;L.forEach((a,x)=>a.rp=x+1)});
}
hitung(LKP);
const pilihTahun=()=>`<div class="th" role="group" aria-label="Pilih tahun data">${[...Y].reverse().map(y=>`<button data-th="${Y.indexOf(y)}" aria-pressed="${Y[T]===y}">${y}</button>`).join('')}</div>`;
const WHY=['','TPT','jumlah','TPT + jumlah'];

// ---------- Alat bantu ----------
const $=s=>document.querySelector(s),fmt=(x,d=2)=>x.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d}),pct=x=>x===null?'–':fmt(x)+'%';
const org=x=>x===null?'–':(Math.round(x/100)*100).toLocaleString('id-ID'),sg=x=>x===null?'–':(x>0?'+':x<0?'−':'')+fmt(Math.abs(x));
const mean=v=>v.reduce((a,b)=>a+b,0)/v.length;
const IC={cari:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',peta:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',rank:'<path d="M5 20v-7h4v7M10 20V5h4v15M15 20v-10h4v10M3 20h18"/>',prio:'<path d="M12 3 2.5 20h19zM12 10v4M12 17v.1"/>',gender:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><path d="M3 20v-3a5 5 0 0 1 8-4M13 20l2-7h4l2 7z"/>',tren:'<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',banding:'<path d="M12 3v18M4 8h5M15 8h5M4 8l-1 6h7L9 8M15 8l-1 6h7l-1-6"/>',star:'<path d="m12 3 2.8 5.8 6.2.9-4.500 4.400 1.100 6.300L12 17.400 6.400 20.400l1.100-6.300L3 9.700l6.200-.9z"/>',tanya:'<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17v.1"/>',home:'<path d="m3 11 9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',back:'<path d="m15 5-7 7 7 7"/>',orang:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'};
const icon=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const provOpt=v=>`<option value="">${T>LKP&&kini!=='cek'?'Semua yang tersedia':'Semua provinsi'}</option>`+P.map((p,i)=>[p.n,i]).filter(([,i])=>T<=LKP||kini==='cek'||P[i].c).sort((a,b)=>a[0].localeCompare(b[0],'id')).map(([n,i])=>`<option value="${i}"${String(i)===v?' selected':''}>${n}</option>`).join('');
const sel=(k,label,opts,v,c='')=>`<label class="${c}">${label}<select data-k="${k}">${typeof opts==='string'?opts:opts.map(([x,t])=>`<option value="${x}"${x===v?' selected':''}>${t}</option>`).join('')}</select></label>`;
const JENIS=[['','Semua'],['0','Kabupaten'],['1','Kota']];
const saring=s=>ada.filter(a=>(!s.prov||a.p==s.prov)&&(!s.jenis||a.k==s.jenis));
const tags=a=>{const t=[a.l==2&&`<span class="tag hi">Prioritas tinggi (${WHY[a.y]})</span>`,a.l==1&&'<span class="tag mid">Prioritas menengah</span>',a.b&&'<span class="tag gp">Gap gender besar</span>',a.w&1&&'<span class="tag">Tinggi terus</span>',a.w&2&&'<span class="tag">↗ Memburuk</span>'].filter(Boolean);return t.length?`<div class="tags">${t.join('')}</div>`:''};
const kosong='<p class="muted">Tidak ada daerah yang cocok. Ubah pilihan di atas.</p>';
const lagi=(n,all)=>n>all?'':`<div class="btns"><button class="btn alt" data-act="lagi">Tampilkan lebih banyak</button></div>`;
const item=(a,i,val,extra='',full='')=>`<a href="#d-${a.id}"><span class="no">${i+1}</span><span><b>${a.n}</b><small>${P[a.p].n}</small>${extra}</span><span class="val">${val}</span>${full&&`<span class="full">${full}</span>`}</a>`;
const LG='<div class="lg"><span><i style="background:var(--m)"></i>Laki-laki</span><span><i style="background:var(--f)"></i>Perempuan</span></div>';
const dumb=(m,f,max)=>{const x=v=>2+v/max*96;return `<span class="db" style="display:block"><u style="left:${x(Math.min(m,f))}%;width:${x(Math.max(m,f))-x(Math.min(m,f))}%"></u><i style="left:${x(m)}%;background:var(--m)"></i><i style="left:${x(f)}%;background:var(--f)"></i></span>`};
const pair=(rows,max)=>`<div class="pair">${rows.map(([n,v,c])=>`<span>${n}</span><div class="bar" style="width:${v/max*100}%;background:${c}"></div><span class="val">${pct(v)}</span>`).join('')}</div>`;

// ---------- Grafik garis ----------
let charts=[];
const grafik=(ser,ket)=>{charts.push(ser);const tb=`<table><tr><th>Tahun</th>${ser.map(s=>`<th>${s.n}</th>`).join('')}</tr>${Y.map((y,i)=>`<tr><td>${y}</td>${ser.map(s=>`<td>${s.v[i]===null?'–':fmt(s.v[i])}</td>`).join('')}</tr>`).join('')}</table>`;
 return `<div class="lg">${ser.map(s=>`<span><i style="background:${s.c}"></i>${s.n}</span>`).join('')}</div><div class="chart" data-c="${charts.length-1}" role="img" aria-label="${ket}. Angkanya ada di tabel di bawah grafik."></div><p class="read">Sentuh grafik untuk melihat angka tiap tahun.</p><details><summary>Tabel angka (%)</summary>${tb}</details>`};
const gambar=()=>document.querySelectorAll('.chart').forEach(el=>{
 const ser=charts[el.dataset.c],w=Math.max(240,el.clientWidth),h=220,l=26,r=12,t=12,b=24,top=Math.max(4,Math.ceil(Math.max(...ser.flatMap(s=>s.v).filter(v=>v!==null))/2)*2),st=top>8?4:2;
 const x=i=>l+(w-l-r)*i/(Y.length-1),y=v=>t+(h-t-b)*(1-v/top);let g='';
 for(let v=0;v<=top;v+=st)g+=`<line x1="${l}" x2="${w-r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l-8}" y="${y(v)}" text-anchor="end" dominant-baseline="central">${v}</text>`;
 g+=Y.map((q,i)=>w<430&&(AKHIR-i)%2?'':`<text x="${x(i)}" y="${h-5}" text-anchor="middle">${q}</text>`).join('')+`<line x1="${x(T)}" x2="${x(T)}" y1="${t}" y2="${h-b}" stroke="var(--ink2)" stroke-dasharray="2 4"/><line class="cr" y1="${t}" y2="${h-b}" stroke="var(--ink2)" visibility="hidden"/>`;
 for(const s of [...ser].reverse()){let d='',on=false;s.v.forEach((v,i)=>{if(v===null){on=false;return}d+=(on?'L':'M')+x(i)+' '+y(v);on=true});
  g+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"${s.dash?' stroke-dasharray="5 6"':''}/>`+s.v.map((v,i)=>v===null||s.dash&&i<AKHIR?'':`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${s.c}" stroke="var(--card)" stroke-width="2"/>`).join('')}
 el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" height="${h}">${g}</svg>`;
 el.onpointermove=el.onpointerdown=e=>{const i=Math.max(0,Math.min(AKHIR,Math.round((e.clientX-el.getBoundingClientRect().left-x(0))/(x(1)-x(0))))),c=el.querySelector('.cr');c.setAttribute('x1',x(i));c.setAttribute('x2',x(i));c.setAttribute('visibility','visible');el.nextElementSibling.textContent=`${Y[i]}: `+ser.map(s=>`${s.n} ${pct(s.v[i])}`).join(' · ')};
});
const NS={n:'Nasional',c:'var(--ink2)',v:NAT.h[2],dash:1};

// ---------- Pantauan (tersimpan di perangkat ini) ----------
let pantau=[];try{pantau=JSON.parse(localStorage.getItem('tpt-pantau')||'[]').filter(i=>byId.has(i))}catch{}
const simpan=()=>{try{localStorage.setItem('tpt-pantau',JSON.stringify(pantau))}catch{}};

// ---------- Halaman ----------
const V={
cek:{t:'Cek Daerah',s:'Cari kabupaten atau kota Anda',i:'cari',c:'#2c7d3c',st:{q:'',prov:''},
 ctl:s=>`<label class="wide">Nama daerah<input data-k="q" type="search" placeholder="Contoh: Ambon" value=""></label>${sel('prov','Provinsi',provOpt(s.prov),s.prov,'wide')}`,
 out(s){const L=A.filter(a=>(!s.prov||a.p==s.prov)&&a.n.toLowerCase().includes(s.q.trim().toLowerCase())).sort((a,b)=>a.n.replace(/^(Kab\.|Kota) /,'').localeCompare(b.n.replace(/^(Kab\.|Kota) /,''),'id')),n=s.n||20;
  return `<div class="card"><p class="muted">${L.length} daerah ditemukan</p><div class="list">${L.slice(0,n).map((a,i)=>item(a,i,pct(a.t),tags(a))).join('')||kosong}</div>${lagi(n,L.length-1)}</div>`}},
peta:{t:'Peta',s:'TPT dan gap gender 38 provinsi',i:'peta',c:'#1565c0',st:{uk:'t',pilih:''},
 ctl:s=>sel('uk','Yang ditampilkan',[['t','TPT total'],['m','TPT laki-laki'],['f','TPT perempuan'],['g','Gap gender (perempuan − laki-laki)']],s.uk,'wide'),
 out(s){s=T>LKP?{...s,uk:'t'}:s;const g=s.uk=='g',cl=v=>g?(v<=-1?0:v<-.25?1:v<=.25?2:v<1?3:4):(v<3?0:v<4?1:v<5?2:v<7?3:4),k=g?'g':'c',nm=v=>g?sg(v)+' pp':pct(v);
  const leg=g?['Laki-laki ≥ 1 pp lebih tinggi','Laki-laki lebih tinggi','Hampir sama (±0,25)','Perempuan lebih tinggi','Perempuan ≥ 1 pp lebih tinggi']:['< 3%','3–3,99%','4–4,99%','5–6,99%','≥ 7%'];
  const p=s.pilih===''?null:P[s.pilih],lama=q=>q.i&&Y[T]<2024,nmP=q=>lama(q)?q.i+' (sebelum pemekaran)':q.n;
  return `<div class="card"><p class="muted">Geser peta ke samping, lalu ketuk provinsi. Skala warna sama untuk semua tahun.${T>LKP?' Untuk 2026 baru tersedia TPT total.':''}</p><div class="scroll"><svg class="map" viewBox="0 0 ${D.box.join(' ')}" role="group" aria-label="Peta provinsi">${P.map((q,i)=>`<path d="${q.d}" fill="var(--${k}${cl(q[s.uk])})" data-prov="${i}" tabindex="0" role="button" aria-label="${nmP(q)} ${nm(q[s.uk])}"/>`).join('')}${P.map((q,i)=>/DKI|Yogya/.test(q.n)?`<path class="hit" d="${q.d}" data-prov="${i}"/>`:'').join('')}${p?`<path class="sel" d="${p.d}"/>`:''}</svg></div><div class="lg">${leg.map((x,i)=>`<span><i style="background:var(--${k}${i})"></i>${x}</span>`).join('')}</div></div>
  <div class="card" id="info" aria-live="polite">${p&&T>LKP?`<h2>${p.n}</h2>${pair([['Total',p.t,'var(--p)'],['Nasional',NAT.t,'var(--ink2)']],Math.max(p.t,NAT.t))}<p class="muted" style="margin-top:8px">${sg(+(p.t-p.h[2][LKP]).toFixed(2))} pp sejak ${Y[LKP]}${p.c?'':' · angka kabupaten/kota belum tersedia'}</p>${p.c?`<div class="btns"><button class="btn" data-act="keprov" data-v="${s.pilih}">Lihat daerahnya</button></div>`:''}`:p?`<h2>${nmP(p)}</h2>${pair([['Laki-laki',p.m,'var(--m)'],['Perempuan',p.f,'var(--f)'],['Total',p.t,'var(--p)']],Math.max(p.m,p.f))}<p class="muted" style="margin-top:8px">Gap gender ${sg(p.g)} pp · ${ada.filter(a=>(lama(p)?P[a.p].i===p.i:a.p==s.pilih)&&a.l==2).length} daerah prioritas tinggi</p><div class="btns"><button class="btn" data-act="keprov" data-v="${s.pilih}">Lihat daerahnya</button></div>`:'<p class="muted">Belum ada provinsi yang dipilih.</p>'}</div>
  <div class="card"><h2>Semua provinsi, ${Y[T]}</h2><table><tr><th>Provinsi</th><th>${g?'Gap (pp)':'TPT (%)'}</th></tr>${P.filter(q=>!lama(q)||q.i===q.n).map(q=>[nmP(q),q[s.uk]]).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<tr><td>${n}</td><td>${g?sg(v):fmt(v)}</td></tr>`).join('')}</table></div>`}},
peringkat:{t:'Peringkat',s:'Urutan tertinggi dan terendah',i:'rank',c:'#c2410c',st:{uk:'t',ar:'-1',prov:'',jenis:'',lv:'p'},
 ctl:s=>T>LKP?sel('lv','Tampilkan',[['p','38 provinsi'],['k',ada.length+' kabupaten/kota']],s.lv)+sel('ar','Urutan',[['-1','Tertinggi'],['1','Terendah']],s.ar)+(s.lv==='k'?sel('prov','Provinsi',provOpt(s.prov),s.prov)+sel('jenis','Jenis daerah',JENIS,s.jenis):''):sel('uk','Ukuran',[['t','TPT total'],['m','TPT laki-laki'],['f','TPT perempuan'],['u','Jumlah penganggur']],s.uk)+sel('ar','Urutan',[['-1','Tertinggi'],['1','Terendah']],s.ar)+sel('prov','Provinsi',provOpt(s.prov),s.prov)+sel('jenis','Jenis daerah',JENIS,s.jenis),
 out(s){const L=saring(s).filter(a=>a[s.uk]!==null).sort((a,b)=>s.ar*(a[s.uk]-b[s.uk])),n=s.n||20,mx=Math.max(...L.map(a=>a[s.uk]),.01);return `<div class="card"><h2>Agustus ${Y[T]}</h2>${s.uk=='u'?'<p class="muted">Perkiraan jumlah orang, dibulatkan ke ratusan</p>':''}<div class="list">${L.slice(0,n).map((a,i)=>item(a,i,s.uk=='u'?org(a.u):pct(a[s.uk]),'',`<span class="bar" style="display:block;width:${a[s.uk]/mx*100}%"></span>`)).join('')||kosong}</div>${lagi(n,L.length-1)}</div>`}},
prioritas:{t:'Prioritas',s:'Daerah yang perlu didahulukan',i:'prio',c:'#c62f3b',st:{lv:'2',tr:'',prov:'',jenis:''},
 ctl:s=>sel('lv','Tingkat',[['2','Tinggi'],['1','Menengah']],s.lv)+sel('tr','Tanda tren',[['','Semua'],['1','Tinggi terus'],['2','Memburuk']],s.tr)+sel('prov','Provinsi',provOpt(s.prov),s.prov)+sel('jenis','Jenis daerah',JENIS,s.jenis),
 out(s){const L=saring(s).filter(a=>a.l==s.lv&&(!s.tr||a.w&s.tr)).sort((a,b)=>(b.y==3)-(a.y==3)||b.t-a.t),n=s.n||20;
  return `<div class="card"><h2>${L.length} daerah, ${Y[T]}</h2>${s.tr&&T<2?'<p class="muted">Tanda tren baru tersedia mulai 2019, karena butuh data tiga tahun.</p>':''}<p class="muted">${s.lv=='2'?T>LKP?`TPT minimal ${fmt(P90)}% (batas ${Y[LKP]}). Jumlah penganggur belum bisa dihitung.`:`TPT minimal ${fmt(P90)}% atau penganggur minimal sekitar ${org(U90)} orang (10% teratas).`:`TPT di atas angka nasional ${fmt(NAT.t)}%, tetapi belum masuk prioritas tinggi.`}</p><div class="list" style="margin-top:8px">${L.slice(0,n).map((a,i)=>item(a,i,pct(a.t)+(a.u===null?'':`<small>${org(a.u)} orang</small>`),tags(a))).join('')||kosong}</div>${lagi(n,L.length-1)}</div>`}},
gender:{t:'Gap Gender',s:'Selisih laki-laki dan perempuan',i:'gender',c:'#7b3fb0',st:{ar:'',prov:'',jenis:''},
 ctl:s=>sel('ar','Tampilkan daerah',[['','Gap terbesar, semua'],['1','Perempuan lebih tinggi'],['-1','Laki-laki lebih tinggi'],['0','Paling setara']],s.ar,'wide')+sel('prov','Provinsi',provOpt(s.prov),s.prov)+sel('jenis','Jenis daerah',JENIS,s.jenis),
 out(s){const L=saring(s),f=L.filter(a=>a.g>0).length,m=L.filter(a=>a.g<0).length,e=L.length-f-m,K=k=>L.filter(a=>a.k==k),n=s.n||20;
  const G=L.filter(a=>!+s.ar||a.g*s.ar>0).sort((a,b)=>(s.ar==='0'?-1:1)*(Math.abs(b.g)-Math.abs(a.g))),mx=Math.max(...G.slice(0,n).flatMap(a=>[a.m,a.f]),1);
  const kel=[[1,'Kota'],[0,'Kabupaten']].filter(([k])=>K(k).length).map(([k,nm])=>[nm,mean(K(k).map(a=>a.m)),mean(K(k).map(a=>a.f))]),km=Math.max(...kel.flatMap(x=>[x[1],x[2]]),1);
  return `<div class="card"><h2>Siapa yang lebih banyak menganggur pada ${Y[T]}?</h2><div class="split"><i style="flex:${f};background:var(--f)"></i><i style="flex:${m};background:var(--m)"></i></div><p><b>${f}</b> daerah TPT perempuan lebih tinggi, <b>${m}</b> daerah laki-laki lebih tinggi${e?`, ${e} sama`:''}.</p></div>
  <div class="card"><h2>Rata-rata menurut jenis daerah</h2>${LG}${kel.map(([nm,a,b])=>`<b>${nm}</b>${pair([['Laki-laki',a,'var(--m)'],['Perempuan',b,'var(--f)']],km)}`).join('<div style="height:12px"></div>')}</div>
  <div class="card"><h2>Daftar daerah</h2><p class="muted">Selisih TPT perempuan dikurangi laki-laki, dalam poin persentase (pp)</p>${LG}<div class="list">${G.slice(0,n).map((a,i)=>item(a,i,sg(a.g)+' pp',a.b?'<div class="tags"><span class="tag gp">Gap besar</span></div>':'',dumb(a.m,a.f,mx)+`<small>Laki-laki ${pct(a.m)} · Perempuan ${pct(a.f)}</small>`)).join('')||kosong}</div>${lagi(n,G.length-1)}</div>`}},
tren:{t:'Tren',s:'Perubahan sejak 2017',i:'tren',c:'#00695f',st:{dari:'2024',ar:'1',prov:'',uk:'t'},
 ctl:s=>{if(!T)return '';if(+s.dari>=Y[T])s.dari=String(Y[T-1]);return sel('dari','Dibandingkan dengan',Y.slice(0,T).reverse().map(y=>[String(y),'Tahun '+y]),s.dari)+sel('ar','Arah',[['1','Naik'],['-1','Turun']],s.ar)+(T>LKP?'':sel('uk','Yang dihitung',[['t','TPT total'],['m','Laki-laki'],['f','Perempuan']],s.uk))+(T>LKP&&!ada.length?'':sel('prov','Provinsi',provOpt(s.prov),s.prov))},
 daftar(s){const k={m:0,f:1,t:2}[s.uk],b=Y.indexOf(+s.dari),C=saring(s).filter(a=>a.h[k][b]!==null).map(a=>({a,d:+(a[s.uk]-a.h[k][b]).toFixed(2)})),L=C.filter(c=>c.d*s.ar>0).sort((x,y)=>s.ar*(y.d-x.d)),n=s.n||20;
  return `<div class="card"><h2>Perubahan ${T>LKP?'kabupaten/kota':'terbesar'} ${s.dari}–${Y[T]}</h2><p class="muted">${C.filter(c=>c.d>0).length} daerah naik, ${C.filter(c=>c.d<0).length} turun</p><div class="list">${L.slice(0,n).map((c,i)=>item(c.a,i,sg(c.d)+' pp',`<small>${pct(c.a.h[k][b])} → ${pct(c.a[s.uk])}</small>`)).join('')||kosong}</div>${lagi(n,L.length-1)}</div>`},
 out:s=>`<div class="card"><h2>TPT nasional</h2>${grafik([{n:'Total',c:'var(--p)',v:NAT.h[2]},{n:'Laki-laki',c:'var(--m)',v:NAT.h[0]},{n:'Perempuan',c:'var(--f)',v:NAT.h[1]}],'Tren TPT nasional 2017 sampai 2026')}</div>${!T?'<div class="card"><p class="muted">2017 adalah tahun pertama, jadi belum ada pembanding. Pilih tahun lain di atas.</p></div>':V.tren.daftar(s)}`},
banding:{t:'Bandingkan',s:'Dua daerah berdampingan',i:'banding',c:'#3949ab',st:{a:'kota-ambon',b:'kab-bogor'},
 ctl(s){const o=v=>P.map((p,i)=>`<optgroup label="${p.n}">${A.filter(a=>a.p==i).map(a=>`<option value="${a.id}"${a.id===v?' selected':''}>${a.n}</option>`).join('')}</optgroup>`).join('');return sel('a','Daerah pertama',o(s.a),s.a)+sel('b','Daerah kedua',o(s.b),s.b)},
 out(s){const a=byId.get(s.a),b=byId.get(s.b),R=[['TPT total',x=>pct(x.t)],['TPT laki-laki',x=>pct(x.m)],['TPT perempuan',x=>pct(x.f)],['Gap gender (pp)',x=>sg(x.g)],['Penganggur',x=>org(x.u)],['Angkatan kerja',x=>org(x.ak)],['Peringkat TPT',x=>x.r===null?'–':x.r+' / '+ada.length],['Prioritas',x=>x.t===null?'–':['Tidak','Menengah','Tinggi'][x.l]]].filter((r,i)=>T<=LKP||i===0||i===7);
  return `<div class="card"><table><tr><th>${Y[T]}</th><th><a href="#d-${a.id}">${a.n}</a></th><th><a href="#d-${b.id}">${b.n}</a></th></tr>${R.map(([n,f])=>`<tr><td>${n}</td><td>${f(a)}</td><td>${f(b)}</td></tr>`).join('')}</table></div><div class="card"><h2>Tren TPT total</h2>${a===b?'<p class="muted">Pilih dua daerah yang berbeda.</p>':grafik([{n:a.n,c:'var(--m)',v:a.h[2]},{n:b.n,c:'var(--f)',v:b.h[2]},NS],'Tren TPT dua daerah')}</div>`}},
pantauan:{t:'Pantauan',s:'Daerah yang Anda simpan',i:'star',c:'#8a5a00',st:{},ctl:null,
 out:()=>`<div class="card">${pantau.length?`<div class="list">${pantau.map((i,x)=>{const a=byId.get(i);return item(a,x,pct(a.t)+(a.d===null?'':`<small>${sg(a.d)} pp sejak ${Y[T-1]}</small>`),tags(a))}).join('')}</div><p class="muted" style="margin-top:8px">Daftar ini hanya tersimpan di perangkat ini.</p>`:'<h2>Belum ada daerah</h2><p class="muted">Buka halaman daerah, lalu ketuk bintang di kanan atas untuk menyimpannya di sini.</p><div class="btns"><a class="btn" href="#cek">Cari daerah</a></div>'}</div>`},
panduan:{t:'Panduan',s:'Arti angka dan sumber data',i:'tanya',c:'#455a64',st:{},ctl:null,
 out:()=>`<div class="card">${[['Tahun berapa saja yang tersedia?','2017 sampai 2026, semuanya kondisi bulan Agustus. Pilih tahun di bagian atas halaman; pilihan itu berlaku di semua menu.'],['Seberapa lengkap data 2026?',`Angka nasional dan 38 provinsi lengkap. Angka kabupaten/kota baru ada untuk ${cakup()}, diambil dari BPS provinsi: ${D.src26.map(([i,u])=>`<a href="${u}">${P[i].n}</a>`).join(', ')}. Tabel ini hanya memuat TPT total, jadi gap gender dan jumlah penganggur 2026 per daerah belum bisa dihitung. Prioritas 2026 memakai batas TPT 2025. Untuk provinsi lain, tabel 2026 belum ditemukan atau belum bisa dibuka (dicek 25 Desember 2026).`],['Apa itu TPT?','Tingkat Pengangguran Terbuka: persentase angkatan kerja yang menganggur. TPT 5% berarti 5 dari 100 orang di angkatan kerja sedang menganggur.'],
 ['Bagaimana prioritas ditentukan?',`Batasnya dihitung ulang tiap tahun. Untuk ${Y[Math.min(T,LKP)]}: tinggi jika TPT termasuk 10% tertinggi (minimal ${fmt(P90)}%) atau jumlah penganggur termasuk 10% terbanyak (minimal sekitar ${org(U90)} orang). Menengah jika TPT di atas angka nasional ${fmt(NAT.t)}%. Ini aturan aplikasi, bukan kategori resmi BPS.`],
 ['Apa itu gap gender?',`TPT perempuan dikurangi TPT laki-laki. Angka plus berarti pengangguran perempuan lebih tinggi. Disebut besar jika selisihnya termasuk 10% terbesar pada tahun itu (${Y[Math.min(T,LKP)]}: minimal ${fmt(G90)} pp).`],
 ['Apa arti tinggi terus dan memburuk?','Tinggi terus: TPT di atas angka nasional setiap tahun dari 2017 sampai tahun yang dipilih. Memburuk: naik dua tahun berturut-turut dengan kenaikan minimal 1 pp. Keduanya tersedia mulai 2019.'],
 ['Dari mana jumlah penganggur?','Perkiraan, dihitung dari TPT dan jumlah penduduk bekerja, lalu dibulatkan ke ratusan. Untuk 2025, totalnya sesuai angka resmi BPS, sekitar 7,46 juta orang. Beberapa data pekerja kosong di BPS dan dihitung dari total provinsinya: Mamberamo Tengah (2024, 2025), serta Sijunjung, Mempawah, Kepulauan Selayar, dan Tambrauw (2017). Kepulauan Yapen dan Mamberamo Tengah 2017 tidak bisa dihitung.'],
 ['Apakah TPT rendah berarti sejahtera?','Belum tentu. Pekerja informal dan orang dengan jam kerja sedikit tetap tercatat bekerja. Angka daerah juga berasal dari survei, jadi selisih kecil belum tentu bermakna.'],
 ['Mengapa sebagian grafik terputus?','Data Lombok Utara 2018 tidak tersedia. Garis provinsi di wilayah Papua dimulai tahun 2024 karena pemekaran. Untuk 2017–2023, peta memakai angka provinsi induknya, yaitu Papua atau Papua Barat.'],
 ['Sumber data','BPS, Survei Angkatan Kerja Nasional (Sakernas) 2017–2026: <a href="https://www.bps.go.id/id/statistics-table/2/MjgyNCMy/tingkat-pengangguran-terbuka-menurut-jenis-kelamin-dan-kabupaten-kota.html">TPT</a> dan <a href="https://www.bps.go.id/id/statistics-table/2/MjgyNSMy/penduduk-berumur-15-tahun-keatas-yang-bekerja-selama-seminggu-terakhir-menurut-kabupaten-kota-dan-lapangan-usaha--orang-.html">penduduk bekerja</a>, dan <a href="https://www.bps.go.id/id/pressrelease/2026/11/05/169961/tingkat-pengangguran-terbuka--tpt--sebesar-4-75-persen---rata-rata-upah-buruh-sebesar-3-42-juta-rupiah.html">rilis Agustus 2026</a>. Peta: <a href="https://github.com/denyherianto/indonesia-geojson-topojson-maps-with-38-provinces">Indonesia GeoJSON &amp; TopoJSON Maps</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, diubah menjadi SVG. Aplikasi ini bukan aplikasi resmi BPS atau pemerintah.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`}
};
// 2026: provinsi lengkap, kabupaten/kota sebagian dan hanya TPT total
const cakup=()=>`${D.areas.filter(a=>a[3][2][AKHIR]!==null).length} dari ${A.length} kabupaten/kota, di ${D.src26.length} provinsi`;
const catat=x=>`<div class="card"><p class="muted">Data ${Y[T]} mencakup ${cakup()}. ${x} <a href="#panduan">Lihat daftarnya</a></p></div>`;
const provBaru=()=>P.map(p=>({n:p.n,t:p.t,d:+(p.t-p.h[2][LKP]).toFixed(2)}));
const belum=x=>`<div class="card"><h2>Data kabupaten/kota ${Y[T]} belum lengkap</h2><p class="muted">${x}</p><div class="btns"><button class="btn" data-th="${LKP}">Lihat ${Y[LKP]}</button><a class="btn alt" href="#peringkat">Peringkat provinsi</a></div></div>`;
const barisP=(q,i,val,full='')=>`<div class="brs"><span class="no">${i+1}</span><b>${q.n}</b><span class="val">${val}</span>${full&&`<span class="full">${full}</span>`}</div>`;
const BARU={
cek:s=>catat('Daerah lain tetap bisa dibuka untuk melihat data 2017–2025.')+V.cek.out(s),
prioritas:s=>catat('Daerah di provinsi lain belum bisa dinilai.')+V.prioritas.out(s),
gender:()=>`<div class="card"><h2>Indonesia, Agustus ${Y[T]}</h2>${pair([['Laki-laki',NAT.m,'var(--m)'],['Perempuan',NAT.f,'var(--f)']],Math.max(NAT.m,NAT.f))}<p style="margin-top:10px">TPT perempuan lebih tinggi ${fmt(NAT.f-NAT.m)} pp. Pada 2025 keduanya hampir sama.</p></div>`+belum('Angka laki-laki dan perempuan per daerah belum tersedia, jadi gap gender per daerah belum bisa dihitung.'),
banding:s=>catat('Tanda – berarti angkanya belum tersedia.')+V.banding.out(s),
pantauan:s=>(pantau.some(i=>byId.get(i).t===null)?catat('Tanda – berarti angkanya belum tersedia.'):'')+V.pantauan.out(s),
peringkat(s){if(s.lv==='k')return catat('')+V.peringkat.out({...s,uk:'t'});const L=provBaru().sort((a,b)=>s.ar*(a.t-b.t)),mx=Math.max(...L.map(q=>q.t));return `<div class="card"><h2>TPT provinsi, Agustus ${Y[T]}</h2><div class="list">${L.map((q,i)=>barisP(q,i,pct(q.t)+`<small>${sg(q.d)} pp</small>`,`<span class="bar" style="display:block;width:${q.t/mx*100}%"></span>`)).join('')}</div><p class="muted" style="margin-top:8px">Angka kecil: perubahan sejak 2025.</p></div>`},
tren(s){const b=Y.indexOf(+s.dari),C=P.filter(p=>p.h[2][b]!==null).map(p=>({n:p.n,a:p.h[2][b],t:p.t,d:+(p.t-p.h[2][b]).toFixed(2)})),L=C.filter(c=>c.d*s.ar>0).sort((x,y)=>s.ar*(y.d-x.d));
 return `<div class="card"><h2>TPT nasional</h2>${grafik([{n:'Total',c:'var(--p)',v:NAT.h[2]},{n:'Laki-laki',c:'var(--m)',v:NAT.h[0]},{n:'Perempuan',c:'var(--f)',v:NAT.h[1]}],'Tren TPT nasional 2017 sampai 2026')}</div><div class="card"><h2>Perubahan provinsi ${s.dari}–${Y[T]}</h2><p class="muted">${C.filter(c=>c.d>0).length} provinsi naik, ${C.filter(c=>c.d<0).length} turun${C.length<38?'. Provinsi di Papua tidak dibandingkan karena pemekaran.':''}</p><div class="list">${L.map((c,i)=>barisP(c,i,sg(c.d)+' pp',`<small>${pct(c.a)} → ${pct(c.t)}</small>`)).join('')}</div></div>`+catat('')+V.tren.daftar({...s,uk:'t'})}
};
// Saat tahun diganti, buang pilihan provinsi yang tidak punya data
const rapikan=()=>{if(T>LKP&&kini!=='cek')for(const v of Object.values(V))if(v!==V.cek&&v.st.prov&&!P[v.st.prov].c)v.st.prov=''};
const keluar=v=>T>LKP&&BARU[kini]?BARU[kini](v.st):v.out(v.st);
const KECIL_NAV=[['','Beranda','home'],['cek','Cek','cari'],['prioritas','Prioritas','prio'],['gender','Gender','gender'],['pantauan','Pantauan','star']];

const beranda=()=>{const baru=T>LKP,Q=baru?provBaru().sort((a,b)=>b.t-a.t):[],nk=[...Q].sort((a,b)=>b.d-a.d)[0],sb=(c,i,n,x)=>`<a class="sorot" href="#peringkat"><span class="ic" style="background:${c}">${icon(i)}</span><span><b>${n}</b><br><span class="muted">${x}</span></span></a>`,top=[...ada].sort((a,b)=>b.t-a.t)[0],gap=[...ada].sort((a,b)=>Math.abs(b.g)-Math.abs(a.g))[0],ban=[...ada].sort((a,b)=>b.u-a.u)[0];
 return `<header class="top home"><svg class="art" viewBox="0 0 560 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" fill="#fff">${[40,70,58,96,84,128,112,160].map((h,i)=>`<rect x="${180+i*46}" y="${240-h}" width="32" height="${h}" rx="6"/>`).join('')}<path d="M196 178 242 150 288 160 334 122 380 134 426 88 472 102 518 52" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="in"><h1 tabindex="-1">Peta Kerja</h1><p>Pengangguran di 514 kabupaten/kota, 2017–2026</p>${pilihTahun()}</div></header>
 <main class="body"><a class="card find" href="#cek" style="text-decoration:none">${icon('cari')}Cari kabupaten atau kota</a><div id="pasang" class="card" hidden></div>
 <div class="menu">${['cek','prioritas','gender','peta','peringkat','tren','banding','pantauan','panduan'].map(k=>`<a href="#${k}"><span style="background:${V[k].c}">${icon(V[k].i)}</span>${V[k].t}</a>`).join('')}</div>
 <div class="card"><h2>Indonesia, Agustus ${Y[T]}</h2><div class="stats" style="margin-top:8px"><div class="stat"><small>TPT nasional</small><b>${pct(NAT.t)}</b></div><div class="stat"><small>Perkiraan penganggur</small><b>${fmt(baru?D.nat.u26:ada.reduce((s,a)=>s+a.u,0)/1e6)} juta</b></div></div>${pair([['Laki-laki',NAT.m,'var(--m)'],['Perempuan',NAT.f,'var(--f)']],Math.max(NAT.m,NAT.f))}</div>
 <div class="card"><h2>Sorotan ${Y[T]}</h2>${baru?sb('#c62f3b','prio',Q[0].n,`TPT provinsi tertinggi: ${pct(Q[0].t)}`)+sb('#2c7d3c','rank',Q.at(-1).n,`TPT provinsi terendah: ${pct(Q.at(-1).t)}`)+sb('#c2410c','tren',nk.n,`Kenaikan terbesar: ${sg(nk.d)} pp sejak 2025`)+`<p class="muted">Kabupaten/kota: ${cakup()}. <a href="#panduan">Lihat daftarnya</a></p>`:[[top,'#c62f3b','prio',`TPT tertinggi: ${pct(top.t)}`],[ban,'#c2410c','orang',`Penganggur terbanyak: sekitar ${org(ban.u)} orang`],[gap,'#7b3fb0','gender',`Gap gender terbesar: perempuan ${pct(gap.f)}, laki-laki ${pct(gap.m)}`]].map(([a,c,i,x])=>`<a class="sorot" href="#d-${a.id}"><span class="ic" style="background:${c}">${icon(i)}</span><span><b>${a.n}</b><br><span class="muted">${x}</span></span></a>`).join('')}</div></main>`};

const detail=a=>{const p=P[a.p],arah=a.g>0?'perempuan':'laki-laki';
 return `<header class="top sub-top" style="background:#0b6e69"><div class="in"><button class="back" data-act="back" aria-label="Kembali">${icon('back')}</button><div><h1 tabindex="-1">${a.n}</h1><p>${p.n}</p></div><button class="star${pantau.includes(a.id)?' on':''}" data-act="star" data-v="${a.id}" aria-pressed="${pantau.includes(a.id)}" aria-label="Simpan ke Pantauan">${icon('star')}</button></div><div class="in" style="display:block">${pilihTahun()}</div></header>
 <main class="body">${T>LKP&&a.t!==null?`<div class="card"><div class="stats four"><div class="stat"><small>TPT total</small><b>${pct(a.t)}</b></div><div class="stat"><small>Sejak ${Y[T-1]}</small><b>${sg(a.d)}<small> pp</small></b></div><div class="stat"><small>Peringkat di provinsi</small><b>${a.rp}<small> / ${p.c}</small></b></div><div class="stat"><small>TPT provinsi</small><b>${pct(p.t)}</b></div></div>${tags(a)}<p style="margin-top:12px">Pada ${Y[T]}, TPT ${a.n} ${a.t>NAT.t?'di atas':a.t<NAT.t?'di bawah':'sama dengan'} angka nasional ${pct(NAT.t)}.</p><p class="muted">Angka laki-laki, perempuan, dan jumlah penganggur ${Y[T]} belum tersedia. <a href="${D.src26.find(x=>x[0]===a.p)[1]}">Sumber: BPS ${p.n}</a></p></div>`:T>LKP?`<div class="card"><h2>Angka ${Y[T]} belum tersedia</h2><p>Baru ada angka provinsi: TPT ${p.n} ${pct(p.t)} pada Agustus ${Y[T]}.</p><div class="btns"><button class="btn" data-th="${LKP}">Lihat ${Y[LKP]}</button></div></div>`:a.t===null?`<div class="card"><h2>Data ${Y[T]} tidak tersedia</h2><p class="muted">BPS tidak memuat angka ${a.n} untuk tahun ini. Pilih tahun lain di atas.</p></div>`:`<div class="card"><div class="stats four"><div class="stat"><small>TPT total</small><b>${pct(a.t)}</b></div><div class="stat"><small>Penganggur</small><b>${org(a.u)}</b></div><div class="stat"><small>Peringkat TPT</small><b>${a.r}<small> / ${ada.length}</small></b></div><div class="stat"><small>${T?'Sejak '+Y[T-1]:'Perubahan'}</small><b>${sg(a.d)}<small>${a.d===null?'':' pp'}</small></b></div></div>${tags(a)}
 <p style="margin-top:12px">Pada ${Y[T]}, TPT ${a.n} ${a.t>NAT.t?'di atas':a.t<NAT.t?'di bawah':'sama dengan'} angka nasional ${pct(NAT.t)}. ${a.g?`Pengangguran ${arah} lebih tinggi ${fmt(Math.abs(a.g))} pp.`:'TPT laki-laki dan perempuan sama.'}</p></div>
 <div class="card"><h2>Laki-laki dan perempuan</h2>${pair([['Laki-laki',a.m,'var(--m)'],['Perempuan',a.f,'var(--f)']],Math.max(a.m,a.f,.01))}</div>`}
 <div class="card"><h2>Tren TPT total</h2>${grafik([{n:a.n,c:'var(--m)',v:a.h[2]},{n:p.n,c:'var(--p)',v:p.h[2]},NS],'Tren TPT '+a.n)}</div>
 <div class="card"><h2>Tren gap gender</h2>${grafik([{n:'Laki-laki',c:'var(--m)',v:a.h[0]},{n:'Perempuan',c:'var(--f)',v:a.h[1]}],'Tren TPT laki-laki dan perempuan '+a.n)}</div>
 <div class="btns" style="margin:0"><button class="btn" data-act="banding" data-v="${a.id}">Bandingkan daerah ini</button></div></main>`};

// ---------- Navigasi ----------
let kini='',langkah=0,ev=null;
const app=$('#app');
function tampil(fokus){
 const h=decodeURIComponent(location.hash.slice(1)),a=h.startsWith('d-')&&byId.get(h.slice(2)),v=V[h];charts=[];kini=v?h:'';rapikan();
 if(a)app.innerHTML=detail(a);
 else if(v)app.innerHTML=`<header class="top sub-top" style="background:${v.c}"><div class="in"><button class="back" data-act="back" aria-label="Kembali">${icon('back')}</button><div><h1 tabindex="-1">${v.t}</h1><p>${v.s}</p></div></div>${h==='panduan'?'':`<div class="in" style="display:block">${pilihTahun()}</div>`}</header><main class="body">${(c=>c&&`<div class="card ctl">${c}</div>`)(v.ctl&&(T<=LKP||h!=='gender')?v.ctl(v.st):'')}<div id="out" style="display:grid;gap:14px">${keluar(v)}</div></main>`;
 else app.innerHTML=beranda();
 if(h==='cek')$('[data-k=q]').value=v.st.q;
 document.title=(a?a.n:v?v.t:'Beranda')+' · Peta Kerja';
 $('#nav').innerHTML=KECIL_NAV.map(([k,t,i])=>`<a href="#${k}"${k===(a?'cek':kini)?' aria-current="page"':''}>${icon(i)}${t}</a>`).join('');
 const th=$('.th'),tb=th&&th.querySelector('[aria-pressed=true]');if(tb)th.scrollLeft=tb.offsetLeft-(th.clientWidth-tb.offsetWidth)/2;
 gambar();pasang();if(fokus){scrollTo(0,0);$('h1').focus({preventScroll:true})}
}
function segar(){const v=V[kini];charts=[];$('#out').innerHTML=keluar(v);gambar()}
addEventListener('hashchange',()=>{langkah++;tampil(true)});
for(const e of ['input','change'])app.addEventListener(e,x=>{const k=x.target.dataset.k;if(!k||(e==='input')!==(x.target.tagName==='INPUT'))return;const s=V[kini].st;s[k]=x.target.value;delete s.n;if(kini==='peringkat'&&k==='lv'){tampil(false);$('[data-k=lv]').focus();return}segar()});
app.addEventListener('click',x=>{
 const pr=x.target.closest('[data-prov]');if(pr){const sc=$('.scroll').scrollLeft,i=pr.dataset.prov;V.peta.st.pilih=i;segar();$('.scroll').scrollLeft=sc;$(`[data-prov="${i}"]`).focus({preventScroll:true});return}
 const th=x.target.closest('[data-th]');if(th){const g=$('.scroll')?.scrollLeft;hitung(+th.dataset.th);tampil(false);$('.th [aria-pressed=true]').focus({preventScroll:true});if(g)$('.scroll').scrollLeft=g;return}
 const b=x.target.closest('[data-act]');if(!b)return;const w=b.dataset.v;
 if(b.dataset.act==='back'){if(langkah>0){langkah-=2;history.back()}else location.hash=''}
 if(b.dataset.act==='lagi'){const s=V[kini].st;s.n=(s.n||20)+30;segar()}
 if(b.dataset.act==='star'){pantau=pantau.includes(w)?pantau.filter(i=>i!==w):[...pantau,w];simpan();const on=pantau.includes(w);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 if(b.dataset.act==='banding'){V.banding.st.a=w;if(V.banding.st.b===w)V.banding.st.b=w==='kota-ambon'?'kab-bogor':'kota-ambon';location.hash='banding'}
 if(b.dataset.act==='keprov'){Object.assign(V.peringkat.st,{prov:w,uk:'t',jenis:'',lv:'k'});delete V.peringkat.st.n;location.hash='peringkat'}
});
app.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.prov){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(gambar,120)});

// ---------- Pemasangan dan mode offline ----------
function pasang(){const el=$('#pasang');if(!el||matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
 if(ev){el.innerHTML='<b>Pasang di HP</b><p class="muted">Buka dari layar utama, bisa tanpa internet.</p><div class="btns"><button class="btn">Pasang aplikasi</button></div>';el.hidden=false;el.querySelector('button').onclick=async()=>{ev.prompt();await ev.userChoice;ev=null;el.hidden=true}}
 else if(/iPhone|iPad/.test(navigator.userAgent)){el.innerHTML='<b>Pasang di iPhone</b><p class="muted">Buka di Safari, ketuk Bagikan, lalu Tambah ke Layar Utama.</p>';el.hidden=false}}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;pasang()});
addEventListener('appinstalled',()=>{ev=null;const el=$('#pasang');if(el)el.hidden=true});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Mode offline tidak aktif:',e.message));
tampil(false);
}

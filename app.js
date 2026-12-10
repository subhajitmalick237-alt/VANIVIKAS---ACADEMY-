'use strict';
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const NAV=[['dash','Dashboard','🏠'],['add','Add New Student','➕'],['students','All Students','👥'],['fees','Monthly Fees','📅'],['collect','Payment Collection','💰'],['receipts','Payment Receipts','🧾'],['att','Attendance','✅'],['remarks','Academic Remarks','📝'],['reports','Financial Reports','📊'],['backup','Backup & Restore','💾'],['settings','Settings','⚙️'],['about','About VANIVIKAS ACADEMY','ℹ️']];
const CLASSES=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','Other'],METHODS=['Cash','UPI','Bank Transfer','Cheque','Other'];
const TAG='LEARN NOT JUST FOR MARKS BUT FOR LIFE.';
/* ---------- IndexedDB ---------- */
let db;
const openDB=()=>new Promise((res,rej)=>{const r=indexedDB.open('vanivikas',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('students',{keyPath:'id'});d.createObjectStore('payments',{keyPath:'id',autoIncrement:true});d.createObjectStore('attendance',{keyPath:'key'});d.createObjectStore('meta',{keyPath:'k'})};r.onsuccess=()=>{db=r.result;res()};r.onerror=()=>rej(r.error)});
const st=(s,m='readonly')=>db.transaction(s,m).objectStore(s);
const rq=r=>new Promise((a,b)=>{r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
const all=s=>rq(st(s).getAll()),put=(s,v)=>rq(st(s,'readwrite').put(v)),del=(s,k)=>rq(st(s,'readwrite').delete(k)),clr=s=>rq(st(s,'readwrite').clear());
const getM=async(k,d)=>{const r=await rq(st('meta').get(k));return r?r.v:d},setM=(k,v)=>put('meta',{k,v});
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s),fv=id=>$('#'+id).value.trim();
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const inr=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const fd=d=>d?d.split('-').reverse().join('/'):'';
const toast=t=>{const x=$('#toast');x.textContent=t;x.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>x.style.display='none',2600)};
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('va|'+s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const openM=h=>{$('#modal').innerHTML='<div class="mb">'+h+'</div>';$('#modal').classList.remove('hidden')},closeM=()=>$('#modal').classList.add('hidden');
const dl=(name,data,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
const opts=(arr,sel)=>arr.map(x=>`<option ${x==sel?'selected':''}>${e(x)}</option>`).join('');
const B=s=>`<span class="b ${s==='PARTIALLY PAID'?'PARTIAL':s==='N/A'?'NA':s}">${s}</span>`;
/* ---------- state & calculations ---------- */
const NOW=new Date(),CY=NOW.getFullYear(),CM=NOW.getMonth();
const S={students:[],pay:[],pm:new Map(),att:[],view:'dash',year:CY,q:'',f:'all',c:'all',menu:false,pre:null,cfg:{}};
async function load(){[S.students,S.pay,S.att]=await Promise.all([all('students'),all('payments'),all('attendance')]);S.pm=new Map();S.pay.forEach(p=>{const k=p.sid+'|'+p.year+'|'+p.month;S.pm.set(k,(S.pm.get(k)||0)+p.amount)});S.cfg=await getM('cfg',{name:'VANIVIKAS ACADEMY',phone:'',addr:'',admin:'Administrator'})}
const paidOf=(sid,y,m)=>S.pm.get(sid+'|'+y+'|'+m)||0;
const dueOf=(s,y,m)=>(y*12+m<+s.admission.slice(0,4)*12+(+s.admission.slice(5,7)-1))?null:+s.fee;
const status=(d,p)=>d==null?'N/A':(d>0&&p>=d)||d===0?'PAID':p>0?'PARTIALLY PAID':'UNPAID';
const lastM=y=>y<CY?11:y===CY?CM:-1;
const pendingYear=(s,y)=>{let t=0;for(let m=0;m<=lastM(y);m++){const d=dueOf(s,y,m);if(d!=null)t+=Math.max(0,d-paidOf(s.id,y,m))}return t};
const outstanding=s=>{let t=0;for(let y=+s.admission.slice(0,4);y<=CY;y++)t+=pendingYear(s,y);return t};
const totalPaid=s=>S.pay.filter(p=>p.sid===s.id).reduce((a,p)=>a+p.amount,0);
const annual=(s,y)=>{let f=0,r=0;for(let m=0;m<12;m++){const d=dueOf(s,y,m);if(d!=null)f+=d;r+=paidOf(s.id,y,m)}return{f,r,p:pendingYear(s,y)}};
const stu=id=>S.students.find(s=>s.id===id);
const curStat=s=>status(dueOf(s,CY,CM),paidOf(s.id,CY,CM));
/* ---------- auth ---------- */
const authed=()=>sessionStorage.getItem('vaAuth')==='1';
async function boot(){await openDB();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
 if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 await load();render()}
async function render(){
 if(!authed()){const h=await getM('pwd');return $('#app').innerHTML=loginHTML(!!h)}
 $('#app').innerHTML=`<div class="hdr"><button class="burger" onclick="tm()">☰</button><img src="icons/logo.png" alt=""><div><b>VANIVIKAS ACADEMY</b><small>Student & Tuition Fee Management System</small></div></div>
 <nav class="nav ${S.menu?'open':''}">${NAV.map(n=>`<a class="${S.view===n[0]?'on':''}" onclick="go('${n[0]}')">${n[2]}&nbsp; ${n[1]}</a>`).join('')}<a onclick="logout()">🔒&nbsp; Logout</a></nav><main>${await V[S.view]()}</main>`;
 scrollTo(0,0)}
const tm=()=>{S.menu=!S.menu;document.querySelector('.nav').classList.toggle('open',S.menu)};
const go=v=>{S.view=v;S.menu=false;render()};
function loginHTML(has){return `<div class="login"><img src="icons/logo.png" alt=""><h1>VANIVIKAS ACADEMY</h1><p>Student & Tuition Fee Management System</p><p><i>${TAG}</i></p><div class="box" style="margin-top:16px">${has?`<label>Administrator password</label><input id="lp" type="password" onkeydown="event.key==='Enter'&&login()"><button class="btn g" style="width:100%;margin-top:10px" onclick="login()">Login</button><p style="text-align:center"><a href="#" style="color:#445;font-size:13px" onclick="forgot();return false">Forgot password?</a></p>`:`<b>First-time setup</b><label>Create administrator password (min 4 characters)</label><input id="np" type="password"><label>Confirm password</label><input id="np2" type="password"><button class="btn g" style="width:100%;margin-top:10px" onclick="setup()">Create & continue</button>`}</div></div>`}
async function setup(){const a=fv('np'),b=fv('np2');if(a.length<4)return toast('Password must be at least 4 characters');if(a!==b)return toast('Passwords do not match');
 const code=Math.random().toString(36).slice(2,10).toUpperCase();await setM('pwd',await sha(a));await setM('rec',await sha(code));sessionStorage.setItem('vaAuth','1');
 openM(`<h2>Save your recovery code</h2><p>If you forget your password, this code is the only way to reset it. Write it down now — it will not be shown again.</p><h1 style="text-align:center;letter-spacing:4px;color:#0B1F4B">${code}</h1><button class="btn g" onclick="closeM();render()">I have saved it</button>`)}
async function login(){if(await sha(fv('lp'))===await getM('pwd')){sessionStorage.setItem('vaAuth','1');render()}else toast('Wrong password')}
function forgot(){openM(`<h2>Reset password</h2><label>Recovery code</label><input id="rc"><label>New password</label><input id="rp" type="password"><button class="btn g" onclick="doReset()">Reset</button> <button class="btn o" onclick="closeM()">Cancel</button>`)}
async function doReset(){if(await sha(fv('rc').toUpperCase())!==await getM('rec'))return toast('Wrong recovery code');if(fv('rp').length<4)return toast('Min 4 characters');await setM('pwd',await sha(fv('rp')));closeM();toast('Password reset. Please login.')}
const logout=()=>{sessionStorage.removeItem('vaAuth');S.menu=false;render()};
/* ---------- views ---------- */
const V={};
V.dash=async()=>{
 const act=S.students.filter(s=>s.active),exp=act.reduce((a,s)=>a+ +s.fee,0),col=S.pay.reduce((a,p)=>a+p.amount,0),pen=act.reduce((a,s)=>a+outstanding(s),0),td=S.pay.filter(p=>p.date===today()).reduce((a,p)=>a+p.amount,0);
 const mon=Array(12).fill(0);S.pay.forEach(p=>{if(+p.date.slice(0,4)===S.year)mon[+p.date.slice(5,7)-1]+=p.amount});const mx=Math.max(...mon,1);
 const lb=await getM('lastBackup',0),old=!lb||(Date.now()-lb>7*864e5);
 const rec=[...S.pay].sort((a,b)=>b.id-a.id).slice(0,8);
 return `<div class="hero"><img src="icons/logo.png" alt=""><div><h2>VANIVIKAS ACADEMY</h2><p>Student & Tuition Fee Management System</p><p><i>${TAG}</i></p></div></div>
 ${old&&S.students.length?`<div class="warn" style="margin-top:12px">⚠️ ${lb?'Last backup was more than 7 days ago.':'You have never taken a backup.'} <a href="#" onclick="go('backup');return false">Back up now</a></div>`:''}
 <div class="cards" style="margin-top:12px">${[['Total Students',S.students.length],['Active Students',act.length],['Inactive Students',S.students.length-act.length],['Monthly Expected Fees',inr(exp)],['Total Fees Collected',inr(col)],['Total Pending Fees',inr(pen)],["Today's Collection",inr(td)]].map(c=>`<div class="card"><small>${c[0]}</small><b>${c[1]}</b></div>`).join('')}</div>
 <div class="box"><h3>Monthly income — ${S.year} <select style="width:auto" onchange="S.year=+this.value;render()">${yearOpts(S.year)}</select></h3><div class="bars" style="margin-bottom:26px">${mon.map((v,i)=>`<div style="height:${v/mx*100}%">${v?`<i>${v}</i>`:''}<span>${MONTHS[i].slice(0,3)}</span></div>`).join('')}</div></div>
 <div class="box"><h3>Recent payments</h3>${rec.length?`<div class="tw"><table><tr><th>Date</th><th>Student</th><th>For</th><th>Amount</th><th>Receipt</th></tr>${rec.map(p=>`<tr><td>${fd(p.date)}</td><td>${e(p.name)}</td><td>${MONTHS[p.month].slice(0,3)} ${p.year}</td><td>${inr(p.amount)}</td><td><a href="#" onclick="rcpt(${p.id});return false">${p.rno}</a></td></tr>`).join('')}</table></div>`:'<p>No payments yet. Add a student, then record a payment.</p>'}</div>`};
const yearOpts=y=>{let o='';for(let i=CY+1;i>=CY-8;i--)o+=`<option ${i===y?'selected':''}>${i}</option>`;return o};
function studentForm(id){const s=stu(id)||{active:true,admission:today(),fee:'',class:'I'};
 return `<div class="grid"><div><label>Student ID</label><input value="${id||'Auto-generated'}" disabled></div><div><label>Full name *</label><input id="f_n" value="${e(s.name)}"></div><div><label>Father's name</label><input id="f_f" value="${e(s.father)}"></div><div><label>Mother's name</label><input id="f_m" value="${e(s.mother)}"></div>
 <div><label>Gender (optional)</label><select id="f_g"><option value=""></option>${opts(['Male','Female','Other'],s.gender)}</select></div><div><label>Mobile number</label><input id="f_p" type="tel" value="${e(s.phone)}"></div><div><label>Class</label><select id="f_c">${opts(CLASSES,s.class)}</select></div><div><label>Subjects (comma separated)</label><input id="f_s" value="${e(s.subjects)}"></div>
 <div><label>Admission date</label><input id="f_a" type="date" value="${s.admission}"></div><div><label>Monthly tuition fee (₹) *</label><input id="f_fee" type="number" min="0" value="${s.fee}"></div></div>
 <button class="btn g" onclick="saveStudent('${id||''}')">Save student</button>${id?'<button class="btn o" onclick="closeM()">Cancel</button>':''}`}
V.add=()=>`<h2>Add New Student</h2><div class="box">${studentForm()}</div>`;
async function saveStudent(id){const n=fv('f_n'),fee=fv('f_fee');if(!n)return toast('Enter student name');if(fee===''||+fee<0)return toast('Enter monthly fee');if(!fv('f_a'))return toast('Enter admission date');
 let s=id?stu(id):{active:true,remarks:'',notes:''};
 if(!id){const c=(await getM('sidc',0))+1;await setM('sidc',c);s.id='VA-'+CY+'-'+String(c).padStart(3,'0')}
 Object.assign(s,{name:n,father:fv('f_f'),mother:fv('f_m'),gender:fv('f_g'),phone:fv('f_p'),class:fv('f_c'),subjects:fv('f_s'),admission:fv('f_a'),fee:+fee});
 await put('students',s);await load();closeM();toast(id?'Student updated':'Student added: '+s.id);if(!id)S.view='students';render()}
function filtered(){const q=S.q.toLowerCase();return S.students.filter(s=>{if(q&&!(s.name.toLowerCase().includes(q)||s.id.toLowerCase().includes(q)||(s.phone||'').includes(q)))return false;if(S.c!=='all'&&s.class!==S.c)return false;const f=S.f;if(f==='active')return s.active;if(f==='inactive')return !s.active;if(['PAID','UNPAID','PARTIALLY PAID'].includes(f))return s.active&&curStat(s)===f;return true})}
V.students=()=>`<h2>All Students</h2><div class="box"><div class="row"><input id="q" placeholder="Search name, ID or phone" value="${e(S.q)}" oninput="S.q=this.value;list()"><select onchange="S.f=this.value;list()">${[['all','All students'],['active','Active'],['inactive','Inactive'],['PAID','Paid (this month)'],['UNPAID','Unpaid (this month)'],['PARTIALLY PAID','Partially paid (this month)']].map(o=>`<option value="${o[0]}" ${S.f===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select><select onchange="S.c=this.value;list()"><option value="all">All classes</option>${CLASSES.map(c=>`<option ${S.c===c?'selected':''}>${c}</option>`).join('')}</select></div></div><div class="box tw" id="list">${listHTML()}</div>`;
function listHTML(){const a=filtered();return a.length?`<table><tr><th>ID</th><th>Name</th><th>Class</th><th>Phone</th><th>Fee</th><th>Due</th><th>Status</th></tr>${a.map(s=>`<tr onclick="profile('${s.id}')" style="cursor:pointer"><td>${s.id}</td><td>${e(s.name)}</td><td>${e(s.class)}</td><td>${e(s.phone)}</td><td>${inr(s.fee)}</td><td>${inr(outstanding(s))}</td><td>${s.active?B(curStat(s)):'<span class="b NA">INACTIVE</span>'}</td></tr>`).join('')}</table>`:'<p>No students found.</p>'}
const list=()=>$('#list').innerHTML=listHTML();
function profile(id){const s=stu(id),ps=S.pay.filter(p=>p.sid===id).sort((a,b)=>b.id-a.id);let pr=0,ab=0;S.att.forEach(a=>{if(a.marks[id]==='P')pr++;if(a.marks[id]==='A')ab++});
 openM(`<div class="row noprint" style="justify-content:flex-end"><button class="btn o s" onclick="closeM()">✖ Close</button></div><h2>${e(s.name)} ${s.active?'':'<span class="b NA">INACTIVE</span>'}</h2>
 <div class="grid"><div><b>ID:</b> ${s.id}</div><div><b>Class:</b> ${e(s.class)}</div><div><b>Father:</b> ${e(s.father)}</div><div><b>Mother:</b> ${e(s.mother)}</div><div><b>Gender:</b> ${e(s.gender)}</div><div><b>Mobile:</b> ${e(s.phone)}</div><div><b>Subjects:</b> ${e(s.subjects)}</div><div><b>Admission:</b> ${fd(s.admission)}</div><div><b>Monthly fee:</b> ${inr(s.fee)}</div><div><b>Total paid:</b> ${inr(totalPaid(s))}</div><div><b>Outstanding:</b> ${inr(outstanding(s))}</div><div><b>Attendance:</b> ${pr} present / ${ab} absent</div></div>
 <div class="row" style="margin-top:8px"><button class="btn g s" onclick="closeM();S.pre={sid:'${id}'};go('collect')">Collect payment</button><button class="btn s" onclick="closeM();S.sel=null;fSel='${id}';go('fees')">Fee register</button><button class="btn s" onclick="openM(studentForm('${id}'))">Edit</button><button class="btn o s" onclick="toggleActive('${id}')">${s.active?'Deactivate':'Activate'}</button><button class="btn r s" onclick="delStudent('${id}')">Delete</button></div>
 <label>Teacher's remarks</label><textarea id="pr" rows="3">${e(s.remarks)}</textarea><label>Personal notes</label><textarea id="pn" rows="3">${e(s.notes)}</textarea><button class="btn s" onclick="saveNotes('${id}')">Save notes</button>
 <h3>Payment history</h3>${ps.length?`<div class="tw"><table><tr><th>Date</th><th>For</th><th>Amount</th><th>Method</th><th>Receipt</th></tr>${ps.map(p=>`<tr><td>${fd(p.date)}</td><td>${MONTHS[p.month].slice(0,3)} ${p.year}</td><td>${inr(p.amount)}</td><td>${e(p.method)}</td><td><a href="#" onclick="rcpt(${p.id});return false">${p.rno}</a></td></tr>`).join('')}</table></div>`:'<p>No payments yet.</p>'}`)}
let fSel=null;
async function saveNotes(id){const s=stu(id);s.remarks=$('#pr').value;s.notes=$('#pn').value;await put('students',s);await load();toast('Notes saved')}
async function toggleActive(id){const s=stu(id);s.active=!s.active;await put('students',s);await load();closeM();toast(s.active?'Activated':'Deactivated');render()}
function delStudent(id){const s=stu(id),n=S.pay.filter(p=>p.sid===id).length;openM(`<h2>Delete ${e(s.name)}?</h2><p>This permanently deletes the student and <b>${n}</b> payment record(s). Download a backup first if unsure. Consider "Deactivate" instead.</p><button class="btn r" onclick="doDel('${id}')">Yes, delete permanently</button> <button class="btn o" onclick="closeM()">Cancel</button>`)}
async function doDel(id){for(const p of S.pay.filter(p=>p.sid===id))await del('payments',p.id);await del('students',id);await load();closeM();toast('Student deleted');render()}
const stuSel=(id,v,act,fn)=>`<select id="${id}" onchange="${fn}">${(act?S.students.filter(s=>s.active||s.id===v):S.students).map(s=>`<option value="${s.id}" ${s.id===v?'selected':''}>${e(s.name)} (${s.id}, Class ${e(s.class)})</option>`).join('')}</select>`;
V.fees=()=>{if(!S.students.length)return '<h2>Monthly Fees</h2><p>Add a student first.</p>';const sid=fSel&&stu(fSel)?fSel:S.students[0].id;fSel=sid;const s=stu(sid),a=annual(s,S.year);
 return `<h2>Monthly Fee Register</h2><div class="box"><div class="row">${stuSel('fs',sid,false,"fSel=this.value;render()")}<select onchange="S.year=+this.value;render()">${yearOpts(S.year)}</select></div></div>
 <div class="cards"><div class="card"><small>Total annual fees</small><b>${inr(a.f)}</b></div><div class="card"><small>Received</small><b>${inr(a.r)}</b></div><div class="card"><small>Pending till today</small><b>${inr(a.p)}</b></div><div class="card"><small>All-year outstanding</small><b>${inr(outstanding(s))}</b></div></div>
 <div class="box tw"><table><tr><th>Month</th><th>Fee</th><th>Paid</th><th>Balance</th><th>Status</th><th>Last payment</th><th>Method</th><th>Remarks</th><th></th></tr>${MONTHS.map((M,m)=>{const d=dueOf(s,S.year,m),p=paidOf(sid,S.year,m),l=S.pay.filter(x=>x.sid===sid&&x.year===S.year&&x.month===m).sort((x,y)=>y.id-x.id)[0];return `<tr><td>${M}</td><td>${d==null?'—':inr(d)}</td><td>${inr(p)}</td><td>${d==null?'—':inr(Math.max(0,d-p))}</td><td>${B(status(d,p))}</td><td>${l?fd(l.date):''}</td><td>${l?e(l.method):''}</td><td>${l?e(l.remarks):''}</td><td>${d!=null&&p<d?`<button class="btn g s" onclick="S.pre={sid:'${sid}',year:${S.year},month:${m}};go('collect')">Pay</button>`:''}</td></tr>`}).join('')}</table></div>`};
V.collect=()=>{const act=S.students.filter(s=>s.active);if(!act.length)return '<h2>Payment Collection</h2><p>Add an active student first.</p>';const p=S.pre||{};S.pre=null;const sid=p.sid||act[0].id;
 let m=p.month;if(m==null){const s=stu(sid);m=CM;for(let i=0;i<=CM;i++){const d=dueOf(s,CY,i);if(d!=null&&paidOf(sid,CY,i)<d){m=i;break}}}
 setTimeout(upd,0);return `<h2>Payment Collection</h2><div class="box"><div class="grid"><div><label>Student</label>${stuSel('p_s',sid,true,'upd()')}</div><div><label>Year</label><select id="p_y" onchange="upd()">${yearOpts(p.year||CY)}</select></div><div><label>Month</label><select id="p_m" onchange="upd()">${MONTHS.map((x,i)=>`<option value="${i}" ${i===m?'selected':''}>${x}</option>`).join('')}</select></div><div><label>Amount received (₹)</label><input id="p_a" type="number" min="1"></div><div><label>Payment date</label><input id="p_d" type="date" value="${today()}"></div><div><label>Method</label><select id="p_t">${opts(METHODS)}</select></div></div><label>Remarks</label><input id="p_r"><p id="p_i" class="warn"></p><button class="btn g" onclick="savePay()">Save payment & generate receipt</button></div>`};
function upd(){if(!$('#p_s'))return;const s=stu(fv('p_s')),y=+fv('p_y'),m=+fv('p_m'),d=dueOf(s,y,m),p=paidOf(s.id,y,m);$('#p_i').innerHTML=d==null?'⚠️ This month is before the admission date.':`Fee ${inr(d)} · Already paid ${inr(p)} · <b>Balance ${inr(Math.max(0,d-p))}</b>`;$('#p_a').value=d==null?'':Math.max(0,d-p)||''}
async function savePay(){const s=stu(fv('p_s')),y=+fv('p_y'),m=+fv('p_m'),amt=+fv('p_a'),d=dueOf(s,y,m),prior=paidOf(s.id,y,m);
 if(!(amt>0))return toast('Enter a valid amount');if(!fv('p_d'))return toast('Enter payment date');
 if(d!=null&&prior+amt>d&&!confirm('This is more than the fee balance for the month. Save anyway?'))return;
 const c=(await getM('rc',0))+1;await setM('rc',c);const rno='VA-R-'+String(c).padStart(6,'0');
 const rec={sid:s.id,name:s.name,father:s.father,cls:s.class,year:y,month:m,amount:amt,date:fv('p_d'),method:fv('p_t'),remarks:fv('p_r'),rno,fee:d||0,bal:Math.max(0,(d||0)-prior-amt),created:Date.now()};
 rec.id=await put('payments',rec);await load();toast('Payment saved');render();rcpt(rec.id)}
function rcpt(id){const p=S.pay.find(x=>x.id===id),c=S.cfg;
 openM(`<div class="noprint row" style="justify-content:flex-end"><button class="btn s" onclick="window.print()">🖨 Print / Save PDF</button><button class="btn g s" onclick="wa(${id})">WhatsApp</button><button class="btn o s" onclick="closeM()">✖ Close</button></div>
 <div class="rc"><div class="top"><img src="icons/logo.png" alt=""><h2>VANIVIKAS ACADEMY</h2><div>Student & Tuition Fee Management System</div><small><i>${TAG}</i></small>${c.addr||c.phone?`<br><small>${e(c.addr)} ${e(c.phone)}</small>`:''}<h3 style="margin:8px 0 0">FEE RECEIPT</h3></div>
 <table>${[['Receipt No.',p.rno],['Student ID',p.sid],['Student name',p.name],["Father's name",p.father],['Class',p.cls],['Payment month',MONTHS[p.month]+' '+p.year],['Amount received','<b>'+inr(p.amount)+'</b>'],['Remaining balance',inr(p.bal)],['Payment date',fd(p.date)],['Payment method',p.method],['Remarks',p.remarks]].map(r=>`<tr><td>${r[0]}</td><td>${r[0]==='Amount received'?r[1]:e(r[1])}</td></tr>`).join('')}</table>
 <div class="sig"><div>Parent / Guardian</div><div>Administrator's Signature</div></div></div>`)}
function wa(id){const p=S.pay.find(x=>x.id===id),s=stu(p.sid)||{},n=(s.phone||'').replace(/\D/g,''),t=`*VANIVIKAS ACADEMY*\nFee Receipt ${p.rno}\nStudent: ${p.name} (${p.sid})\nClass: ${p.cls}\nMonth: ${MONTHS[p.month]} ${p.year}\nAmount received: ${inr(p.amount)}\nBalance: ${inr(p.bal)}\nDate: ${fd(p.date)} (${p.method})\n_${TAG}_`;
 window.open('https://wa.me/'+(n.length===10?'91'+n:n)+'?text='+encodeURIComponent(t),'_blank')}
V.receipts=()=>`<h2>Payment Receipts</h2><div class="box"><input id="rq" placeholder="Search receipt no., name or ID" oninput="rl()"></div><div class="box tw" id="rl">${rlHTML('')}</div>`;
const rl=()=>$('#rl').innerHTML=rlHTML($('#rq').value);
const rlHTML=q=>{q=q.toLowerCase();const a=[...S.pay].sort((x,y)=>y.id-x.id).filter(p=>!q||(p.rno+p.name+p.sid).toLowerCase().includes(q));return a.length?`<table><tr><th>Receipt</th><th>Date</th><th>Student</th><th>For</th><th>Amount</th><th></th></tr>${a.map(p=>`<tr><td>${p.rno}</td><td>${fd(p.date)}</td><td>${e(p.name)}</td><td>${MONTHS[p.month].slice(0,3)} ${p.year}</td><td>${inr(p.amount)}</td><td><button class="btn s" onclick="rcpt(${p.id})">View</button></td></tr>`).join('')}</table>`:'<p>No receipts.</p>'};
let attD=today();
V.att=()=>{const rec=S.att.find(a=>a.key===attD),mk=rec?rec.marks:{};return `<h2>Attendance</h2><div class="box"><label>Date</label><input type="date" value="${attD}" onchange="attD=this.value;render()"></div><div class="box tw"><table><tr><th>Student</th><th>Class</th><th>Mark</th></tr>${S.students.filter(s=>s.active).map(s=>`<tr><td>${e(s.name)}</td><td>${e(s.class)}</td><td><button class="btn s ${mk[s.id]==='P'?'':'o'}" onclick="mark('${s.id}','P')">Present</button><button class="btn s ${mk[s.id]==='A'?'r':'o'}" onclick="mark('${s.id}','A')">Absent</button></td></tr>`).join('')}</table></div>`};
async function mark(id,v){let r=S.att.find(a=>a.key===attD)||{key:attD,marks:{}};r.marks[id]=v;await put('attendance',r);await load();const y=scrollY;await render();scrollTo(0,y)}
V.remarks=()=>{if(!S.students.length)return '<h2>Academic Remarks</h2><p>Add a student first.</p>';const sid=fSel&&stu(fSel)?fSel:S.students[0].id;fSel=sid;const s=stu(sid);return `<h2>Academic Remarks</h2><div class="box">${stuSel('rs',sid,false,"fSel=this.value;render()")}<label>Teacher's remarks (progress, strengths, areas to improve)</label><textarea id="pr" rows="6">${e(s.remarks)}</textarea><label>Personal notes</label><textarea id="pn" rows="4">${e(s.notes)}</textarea><button class="btn g" onclick="saveNotes('${sid}')">Save remarks</button></div>`};
/* ---------- reports ---------- */
let R={t:'daily',d:today(),y:CY,m:CM};
const RT=[['daily','Daily Collection'],['monthly','Monthly Collection'],['annual','Annual Collection'],['student','Student-wise Fee'],['outstanding','Outstanding Fees'],['history','Payment History'],['class','Class-wise Collection']];
function report(){const pl=[...S.pay].sort((a,b)=>a.date<b.date?-1:1),pr=p=>[p.rno,fd(p.date),p.sid,p.name,p.cls,MONTHS[p.month]+' '+p.year,p.amount,p.method],ph=['Receipt','Date','ID','Name','Class','For','Amount','Method'],sum=r=>r.reduce((a,x)=>a+x[x.length>7?6:1],0);let h,r,ttl;
 if(R.t==='daily'){ttl='Daily Collection — '+fd(R.d);h=ph;r=pl.filter(p=>p.date===R.d).map(pr)}
 else if(R.t==='monthly'){ttl='Monthly Collection — '+MONTHS[R.m]+' '+R.y;h=ph;r=pl.filter(p=>p.date.slice(0,7)===R.y+'-'+String(R.m+1).padStart(2,'0')).map(pr)}
 else if(R.t==='annual'){ttl='Annual Collection — '+R.y;h=['Month','Payments','Collected'];r=MONTHS.map((M,i)=>{const x=pl.filter(p=>+p.date.slice(0,4)===R.y&&+p.date.slice(5,7)-1===i);return[M,x.length,x.reduce((a,p)=>a+p.amount,0)]})}
 else if(R.t==='student'){ttl='Student-wise Fee Report — '+R.y;h=['ID','Name','Class','Annual fee','Received','Pending (till today)'];r=S.students.map(s=>{const a=annual(s,R.y);return[s.id,s.name,s.class,a.f,a.r,a.p]})}
 else if(R.t==='outstanding'){ttl='Outstanding Fee Report (all years, till today)';h=['ID','Name','Class','Mobile','Outstanding'];r=S.students.filter(s=>s.active).map(s=>[s.id,s.name,s.class,s.phone||'',outstanding(s)]).filter(x=>x[4]>0)}
 else if(R.t==='history'){ttl='Payment History';h=ph;r=pl.map(pr)}
 else{ttl='Class-wise Collection — '+R.y;h=['Class','Students','Collected'];r=CLASSES.map(c=>{const x=pl.filter(p=>p.cls===c&&+p.date.slice(0,4)===R.y);return[c,S.students.filter(s=>s.class===c).length,x.reduce((a,p)=>a+p.amount,0)]}).filter(x=>x[1]||x[2])}
 return{h,r,ttl}}
V.reports=()=>{const x=report(),tot=x.h.includes('Amount')?x.r.reduce((a,v)=>a+v[6],0):x.h.includes('Collected')?x.r.reduce((a,v)=>a+v[2],0):x.h[x.h.length-1]==='Outstanding'?x.r.reduce((a,v)=>a+v[4],0):null;
 return `<h2 class="noprint">Financial Reports</h2><div class="box noprint"><div class="row"><select onchange="R.t=this.value;render()">${RT.map(t=>`<option value="${t[0]}" ${R.t===t[0]?'selected':''}>${t[1]}</option>`).join('')}</select>${R.t==='daily'?`<input type="date" value="${R.d}" onchange="R.d=this.value;render()">`:''}${R.t==='monthly'?`<select onchange="R.m=+this.value;render()">${MONTHS.map((m,i)=>`<option value="${i}" ${i===R.m?'selected':''}>${m}</option>`).join('')}</select>`:''}${['monthly','annual','student','class'].includes(R.t)?`<select onchange="R.y=+this.value;render()">${yearOpts(R.y)}</select>`:''}<button class="btn" onclick="csv()">⬇ CSV / Excel</button><button class="btn g" onclick="prt()">🖨 PDF / Print</button></div></div>
 <div class="box"><div style="text-align:center"><b>VANIVIKAS ACADEMY</b><br><small><i>${TAG}</i></small></div><h3>${x.ttl}</h3><div class="tw"><table><tr>${x.h.map(h=>`<th>${h}</th>`).join('')}</tr>${x.r.map(r=>`<tr>${r.map((c,i)=>`<td>${typeof c==='number'&&/Amount|Collected|fee|Received|Pending|Outstanding/.test(x.h[i])?inr(c):e(c)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${x.h.length}">No records.</td></tr>`}</table></div>${tot!=null?`<p><b>Total: ${inr(tot)}</b></p>`:''}</div>`};
const csv=()=>{const x=report(),q=v=>'"'+String(v).replace(/"/g,'""')+'"';dl(x.ttl.replace(/[^\w]+/g,'_')+'.csv','\ufeff'+[x.h,...x.r].map(r=>r.map(q).join(',')).join('\r\n'),'text/csv')};
const prt=()=>{document.body.classList.add('print-main');window.print();setTimeout(()=>document.body.classList.remove('print-main'),500)};
/* ---------- backup ---------- */
V.backup=async()=>{const lb=await getM('lastBackup',0);return `<h2>Backup & Restore</h2><div class="box"><p>Your records are saved only on this device. Last backup: <b>${lb?new Date(lb).toLocaleString():'never'}</b>.</p><button class="btn g" onclick="backup()">⬇ Download complete backup</button><p class="warn">Keep a copy in Google Drive / WhatsApp / email-to-self. To move to a new device: download a backup here, open the app there, and restore it.</p></div><div class="box"><h3>Restore from backup</h3><p>This <b>replaces</b> all current records on this device.</p><input type="file" id="rf" accept=".json,application/json"><button class="btn r" style="margin-top:8px" onclick="restore()">Restore backup</button></div>`};
async function backup(){const d={app:'vanivikas',v:1,date:new Date().toISOString(),students:S.students,payments:S.pay,attendance:S.att,meta:await all('meta')};dl('VANIVIKAS_backup_'+today()+'.json',JSON.stringify(d),'application/json');await setM('lastBackup',Date.now());toast('Backup downloaded');render()}
async function restore(){const f=$('#rf').files[0];if(!f)return toast('Choose a backup file first');let d;try{d=JSON.parse(await f.text());if(d.app!=='vanivikas'||!Array.isArray(d.students))throw 0}catch(_){return toast('Not a valid VANIVIKAS backup file')}
 if(!confirm('Replace ALL current records with this backup ('+d.students.length+' students, '+d.payments.length+' payments)?'))return;
 for(const s of ['students','payments','attendance','meta'])await clr(s);
 for(const x of d.students)await put('students',x);for(const x of d.payments)await put('payments',x);for(const x of d.attendance||[])await put('attendance',x);for(const x of d.meta||[])await put('meta',x);
 await load();toast('Backup restored');render()}
/* ---------- settings / about ---------- */
V.settings=()=>{const c=S.cfg;return `<h2>Settings</h2><div class="box"><h3>Receipt details</h3><label>Academy address</label><input id="c_a" value="${e(c.addr)}"><label>Contact phone</label><input id="c_p" value="${e(c.phone)}"><button class="btn g" onclick="saveCfg()">Save</button></div><div class="box"><h3>Change password</h3><label>Current password</label><input id="o_p" type="password"><label>New password</label><input id="n_p" type="password"><button class="btn" onclick="chPw()">Change password</button></div>`};
async function saveCfg(){S.cfg.addr=fv('c_a');S.cfg.phone=fv('c_p');await setM('cfg',S.cfg);toast('Saved')}
async function chPw(){if(await sha(fv('o_p'))!==await getM('pwd'))return toast('Current password is wrong');if(fv('n_p').length<4)return toast('Min 4 characters');await setM('pwd',await sha(fv('n_p')));toast('Password changed')}
V.about=()=>`<div class="hero"><img src="icons/logo.png" alt=""><div><h2>VANIVIKAS ACADEMY</h2><p>Student & Tuition Fee Management System</p><p><i>${TAG}</i></p></div></div><div class="box"><p>A private, offline tuition register. All student and fee records stay on this device (IndexedDB) and are never sent to any server. Use Backup & Restore regularly and when changing phones.</p><p>Version 1.0</p></div>`;
boot();

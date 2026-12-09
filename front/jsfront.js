const PR=['Низкий','Средний','Высокий'],ST={all:'Все',up:'Предстоящие',done:'Выполненные',over:'Просроченные',doing:'В процессе'},
MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],
TT={diary:'Дневник',all:'Все задания',stats:'Статистика',set:'Настройки'};
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0'),ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,fmt=s=>s.split('-').reverse().slice(0,2).join('.');
const DEF={tasks:[],settings:{theme:'light',notify:true,autostart:false,colors:{light:{},dark:{}},subjects:[{name:'Математика',color:'#7c5cf0'},{name:'Русский язык',color:'#e5586e'},{name:'Физика',color:'#2a9fd6'},{name:'История',color:'#d49a1c'},{name:'Английский',color:'#3fb27f'}]}};
const store=window.api||{get:async()=>JSON.parse(localStorage.d||'null'),set:async d=>{localStorage.d=JSON.stringify(d)},onChange(){}};
let D,S={v:'diary',date:ymd(new Date()),m:new Date(),f:'all',q:'',sort:'date',edit:null};
const subj=n=>D.settings.subjects.find(s=>s.name===n)||{color:'#8a85a3'};
const due=t=>new Date(t.date+'T'+(t.time||'23:59'));
const st=t=>t.status==='done'?'done':due(t)<new Date()?'over':t.status==='doing'?'doing':'up';
const empty='<div class="card empty mu">Здесь пока пусто. Нажмите «Добавить задание».</div>';

const card=t=>{const s=st(t);return `<div class="task ${s}" draggable="true" data-id="${t.id}"><button class="chk ${t.status==='done'?'on':''}" data-act="toggle" data-id="${t.id}">${t.status==='done'?'✓':''}</button>
<div class="tb"><b>${esc(t.title)}</b><small>${esc(t.desc)}</small><div class="meta"><span class="chip" style="--c:${subj(t.subject).color}">${esc(t.subject||'Без предмета')}</span><span class="pri p${t.priority}">${PR[t.priority]}</span><span class="mu">${fmt(t.date)} ${t.time||''}</span>${s==='over'?'<span class="badge">Просрочено</span>':s==='doing'?'<span class="badge b2">В процессе</span>':''}</div></div>
<div class="acts"><button data-act="edit" data-id="${t.id}">✎</button><button data-act="del" data-id="${t.id}">✕</button></div></div>`};

function diary(){const m=S.m,y=m.getFullYear(),mo=m.getMonth(),off=(new Date(y,mo,1).getDay()+6)%7,n=new Date(y,mo+1,0).getDate(),today=ymd(new Date());
 let c='';for(let i=0;i<off;i++)c+='<div></div>';
 for(let d=1;d<=n;d++){const k=`${y}-${pad(mo+1)}-${pad(d)}`;c+=`<div class="d ${k===S.date?'sel':''} ${k===today?'today':''}" data-day="${k}">${d}${D.tasks.some(t=>t.date===k)?'<i></i>':''}</div>`}
 const day=D.tasks.filter(t=>t.date===S.date).sort((a,b)=>(a.time||'').localeCompare(b.time||'')),
 dl=D.tasks.filter(t=>t.status!=='done'&&due(t)>=new Date()).sort((a,b)=>due(a)-due(b)).slice(0,4),
 done=D.tasks.filter(t=>t.status==='done').length,p=D.tasks.length?Math.round(done/D.tasks.length*100):0,
 title=new Date(S.date+'T00:00').toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
 return `<div class="grid2"><div><div class="card"><div class="cal-h"><button class="btn g" data-act="pm">‹</button><b>${MONTHS[mo]} ${y}</b><button class="btn g" data-act="nm">›</button></div>
 <div class="cal">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>`<div class="dw">${x}</div>`).join('')}${c}</div></div>
 <div class="card" style="margin-top:20px"><h3>Ближайшие дедлайны</h3>${dl.map(t=>`<div class="dl"><span class="chip" style="--c:${subj(t.subject).color}">${esc(t.subject||'—')}</span> ${esc(t.title)}<small>${fmt(t.date)} ${t.time||''}</small></div>`).join('')||'<p class="mu">Дедлайнов нет</p>'}</div></div>
<div>${day.map(card).join('')||empty}</div></div>`}

const lst=()=>{const q=S.q.toLowerCase(),l=D.tasks.filter(t=>(S.f==='all'||st(t)===S.f)&&(t.title+' '+t.subject).toLowerCase().includes(q));
 l.sort(S.sort==='pri'?(a,b)=>b.priority-a.priority||due(a)-due(b):(a,b)=>due(a)-due(b));return l.map(card).join('')||empty};
const all=()=>`<div class="tabs">${Object.entries(ST).map(([k,v])=>`<button data-f="${k}" class="${S.f===k?'on':''}">${v}</button>`).join('')}</div>
<div class="bar2"><input id="q" placeholder="Поиск по названию и предмету" value="${esc(S.q)}"><select id="sort"><option value="date">По дате</option><option value="pri" ${S.sort==='pri'?'selected':''}>По приоритету</option></select></div><div id="list">${lst()}</div>`;

function stats(){const T=D.tasks,done=T.filter(t=>t.status==='done').length,over=T.filter(t=>st(t)==='over').length,p=T.length?done/T.length*100:0,
 bx=(n,v,c)=>`<div class="card"><span class="mu">${n}</span><div class="num" ${c?`style="color:${c}"`:''}>${v}</div></div>`,
 rows=D.settings.subjects.map(s=>{const a=T.filter(t=>t.subject===s.name),d=a.filter(t=>t.status==='done').length;return `<div class="sr"><div><b>${esc(s.name)}</b><span class="mu">${d}/${a.length}</span></div><div class="bar" style="--c:${s.color}"><i style="width:${a.length?d/a.length*100:0}%"></i></div></div>`}).join('');
 return `<div class="stats">${bx('Всего заданий',T.length)}${bx('Выполнено',done,'var(--ok)')}${bx('Не выполнено',T.length-done)}${bx('Просрочено',over,'var(--bad)')}</div>
 <div class="grid2" style="margin-top:20px"><div class="card ctr"><svg viewBox="0 0 100 100" width="180"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--soft)" stroke-width="12"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--ac)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${p*2.64} 264" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-size="18" font-weight="700" fill="var(--tx)">${Math.round(p)}%</text></svg><p class="mu">Процент выполнения</p></div>
 <div class="card"><h3>По предметам</h3>${rows||'<p class="mu">Добавьте предметы в настройках</p>'}</div></div>`}

function sets(){const s=D.settings;return `<div class="card set"><h3>Оформление</h3><label>Тема</label><select data-set="theme"><option value="light">Светлая</option><option value="dark" ${s.theme==='dark'?'selected':''}>Тёмная</option></select>
<h3>Цвета (${s.theme==='dark'?'тёмная':'светлая'} тема)</h3>${[['ac','Акцентный цвет'],['bg','Фон'],['card','Панели и карточки'],['tx','Текст']].map(([k,l])=>`<div class="sub"><input type="color" data-cc="${k}" value="${cv(k)}"><span>${l}</span></div>`).join('')}<button class="btn g" data-act="rc">Сбросить цвета</button>
<h3>Уведомления</h3><label class="ck"><input type="checkbox" data-set="notify" ${s.notify?'checked':''}> Показывать напоминания</label>
<h3>Запуск</h3><label class="ck"><input type="checkbox" data-set="autostart" ${s.autostart?'checked':''}> Запускать вместе с системой</label>
<h3>Предметы</h3>${s.subjects.map((x,i)=>`<div class="sub"><input type="color" data-sc="${i}" value="${x.color}"><span>${esc(x.name)}</span><button data-act="rs" data-i="${i}">✕</button></div>`).join('')}
<div class="sub"><input id="ns" placeholder="Новый предмет"><button class="btn" data-act="as">Добавить</button></div></div>`}

function openForm(t){S.edit=t?t.id:null;const x=t||{title:'',subject:D.settings.subjects[0]?.name||'',desc:'',date:S.date,time:'18:00',priority:1,remind:30,status:'todo'},
 sel=(id,o,v)=>`<select id="f_${id}">${o.map(([k,l])=>`<option value="${esc(k)}" ${String(k)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
 $('#modal').innerHTML=`<div class="card mb"><h3>${t?'Редактировать задание':'Новое задание'}</h3><label>Название</label><input id="f_title" value="${esc(x.title)}">
<div class="row"><div><label>Предмет</label>${sel('subject',D.settings.subjects.map(s=>[s.name,s.name]),x.subject)}</div><div><label>Приоритет</label>${sel('priority',PR.map((p,i)=>[i,p]),x.priority)}</div></div>
<label>Описание и материалы</label><textarea id="f_desc" rows="3">${esc(x.desc)}</textarea>
<div class="row"><div><label>Дата</label><input id="f_date" type="date" value="${x.date}"></div><div><label>Время сдачи</label><input id="f_time" type="time" value="${x.time}"></div></div>
<div class="row"><div><label>Напоминание</label>${sel('remind',[[0,'Выключено'],[15,'За 15 минут'],[30,'За 30 минут'],[60,'За 1 час'],[1440,'За 1 день']],x.remind)}</div><div><label>Статус</label>${sel('status',[['todo','К выполнению'],['doing','В процессе'],['done','Выполнено']],x.status)}</div></div>
<div class="ft"><button class="btn g" data-act="close">Отмена</button><button class="btn" data-act="save">Сохранить</button></div></div>`;
 $('#modal').classList.add('on');$('#f_title').focus()}

function saveForm(){const v=i=>$('#f_'+i).value;if(!v('title').trim()||!v('date'))return;
 const o={title:v('title').trim(),subject:v('subject'),desc:v('desc'),date:v('date'),time:v('time'),priority:+v('priority'),remind:+v('remind'),status:v('status'),notified:false};
 if(S.edit)Object.assign(D.tasks.find(t=>t.id===S.edit),o);else D.tasks.push({id:Date.now().toString(36),...o});
 $('#modal').classList.remove('on');commit()}

const cs=()=>{const s=D.settings;s.colors=s.colors||{light:{},dark:{}};return s.colors[s.theme]=s.colors[s.theme]||{}};
const cv=k=>cs()[k]||getComputedStyle(document.documentElement).getPropertyValue('--'+k).trim();
function applyColors(){const r=document.documentElement.style,c=cs();
 ['ac','bg','card','tx','soft','ac2'].forEach(k=>r.removeProperty('--'+k));
 ['ac','bg','card','tx'].forEach(k=>c[k]&&r.setProperty('--'+k,c[k]));
 if(c.ac||c.card)r.setProperty('--soft','color-mix(in srgb,var(--ac) 9%,var(--card))');
 if(c.ac)r.setProperty('--ac2','color-mix(in srgb,var(--ac) 22%,var(--card))')}
const V={diary,all,stats,set:sets};
function render(){document.documentElement.dataset.theme=D.settings.theme;applyColors();
 document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.nav===S.v));
 $('#h').textContent=TT[S.v];$('#main').innerHTML=V[S.v]()}
async function commit(){await store.set(D);render()}



document.addEventListener('click',e=>{if(e.target.id==='modal')return $('#modal').classList.remove('on');
 const el=e.target.closest('[data-act],[data-day],[data-f],[data-nav]');if(!el)return;const d=el.dataset,t=D.tasks.find(x=>x.id===d.id);
 if(d.nav){S.v=d.nav;render()}else if(d.day){S.date=d.day;render()}else if(d.f){S.f=d.f;render()}
 else switch(d.act){
  case'add':openForm();break;case'edit':openForm(t);break;
  case'del':if(d.arm){D.tasks=D.tasks.filter(x=>x!==t);commit()}else{d.arm=1;el.textContent='Удалить?';setTimeout(()=>{delete el.dataset.arm;el.textContent='✕'},2500)}break;
  case'toggle':t.status=t.status==='done'?'todo':'done';commit();break;
  case'pm':S.m=new Date(S.m.getFullYear(),S.m.getMonth()-1,1);render();break;
  case'nm':S.m=new Date(S.m.getFullYear(),S.m.getMonth()+1,1);render();break;
  case'close':$('#modal').classList.remove('on');break;case'save':saveForm();break;
  case'as':{const n=$('#ns').value.trim();if(n){D.settings.subjects.push({name:n,color:'#7c5cf0'});commit()}break}
  case'rc':D.settings.colors={light:{},dark:{}};commit();break;
  case'rs':D.settings.subjects.splice(+d.i,1);commit()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.set){D.settings[t.dataset.set]=t.type==='checkbox'?t.checked:t.value;commit()}
 else if(t.dataset.cc){cs()[t.dataset.cc]=t.value;commit()}
 else if(t.dataset.sc){D.settings.subjects[t.dataset.sc].color=t.value;commit()}
 else if(t.id==='sort'){S.sort=t.value;$('#list').innerHTML=lst()}});
document.addEventListener('input',e=>{if(e.target.dataset.cc){cs()[e.target.dataset.cc]=e.target.value;applyColors()}if(e.target.id==='q'){S.q=e.target.value;$('#list').innerHTML=lst()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal').classList.remove('on')});
document.addEventListener('dragstart',e=>{const c=e.target.closest('.task');if(c)e.dataTransfer.setData('t',c.dataset.id)});
document.addEventListener('dragover',e=>{if(e.target.closest('.d'))e.preventDefault()});
document.addEventListener('drop',e=>{const c=e.target.closest('.d'),t=D.tasks.find(x=>x.id===e.dataTransfer.getData('t'));if(c&&t){t.date=c.dataset.day;t.notified=false;commit()}});

(async()=>{D=await store.get()||structuredClone(DEF);store.onChange(async()=>{D=await store.get();render()});render()})();
document.body.classList.toggle('mac',/Mac/.test(navigator.platform));
if(typeof Neutralino!=='undefined'){ // только лёгкая версия: свои кнопки окна
 $('#wc').style.display='flex';
 $('#wmin').onclick=()=>Neutralino.window.minimize();
 $('#wmax').onclick=async()=>(await Neutralino.window.isMaximized())?Neutralino.window.unmaximize():Neutralino.window.maximize();
 $('#wclose').onclick=()=>Neutralino.app.exit();
 Neutralino.window.setDraggableRegion('drag');
}

'use strict';
(()=>{
const $=q=>document.querySelector(q), dlg=$('#dialog'), main=$('#main');
const esc=x=>String(x??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const shapes={
 menu:'M3 5h18M3 12h18M3 19h18',panel:'M3 4h18v16H3z M10 4v16',find:'M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 job:'M3 7h18v13H3zM8 7V4h8v3 M3 11q9 5 18 0 M12 12v3',
 users:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2 M17 4q6 4 0 8 M19 15q4 2 3 6',
 save:'M6 3H18Q19 3 19 5V21L12 16L5 21V5Q5 3 6 3Z',star:'M12 2C14 10 14 10 22 12C14 14 14 14 12 22C10 14 10 14 2 12C10 10 10 10 12 2Z',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7',data:'M3 4h18v16H3z M3 10h18 M3 15h18 M10 4v16',
 swap:'M3 7h17l-4-4M21 17H4l4 4',back:'M21 12H3m7-7-7 7 7 7',go:'M3 12h18m-7-7 7 7-7 7',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6 M12 7v.2',
 ext:'M10 5H4v15h15v-6 M14 3h7v7M21 3 10 14',close:'M5 5l14 14M19 5 5 19',yes:'M4 13l5 5L20 6',
 help:'M9 8a3.3 3.3 0 1 1 5 3c-1.6 1-2 2-2 3M12 18v.3',docs:'M5 3h10l4 4v14H5z M14 3v6h5 M9 13h6m-6 4h4',
 bell:'M9 19q3 5 6 0M3 17h18l-2-4V9a7 7 0 0 0-14 0v4zM12 2V1',
 org:'M4 21V3h12v18M16 9h4v12M2 21h20M8 7h.5m3 0h.5M8 11h.5m3 0h.5M8 15h.5m3 0h.5',
 download:'M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5',home:'M3 11l9-8 9 8 M5 10v11h5v-6h4v6h5V10'};
const ic=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[k]+'"/></svg>';
const button=(k,label,cls='btn',icon='')=>'<button type="button" class="'+cls+'" data-do="'+esc(k)+'">'+(icon?ic(icon):'')+esc(label)+'</button>';
const icon=(k,s,i,cls='')=>'<button type="button" class="icon '+cls+'" aria-label="'+esc(s)+'" title="'+esc(s)+'" data-do="'+esc(k)+'">'+ic(i)+'</button>';
const pill=(v,c='')=>'<span class="pill '+c+'">'+esc(v)+'</span>';
const meta=(a,c='')=>'<div class="meta">'+[...new Set(a.filter(Boolean))].map(x=>pill(x,c)).join('')+'</div>';
const rub=v=>v==null?'По договорённости':v.toLocaleString('ru-RU')+' ₽';
const days=v=>v==null?'Уточнить':v+' дн.';
const norm=v=>String(v||'').toLowerCase().replaceAll('ё','е').replace(/1c/g,'1с');
const badge=s=>'<div class="avatar">'+esc(s.split(/ +/).slice(0,2).map(x=>x[0]).join('').toUpperCase())+'</div>';
const external=(url,txt)=>/^https?:\/\//i.test(url)?'<a class="source" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(txt)+ic('ext')+'</a>':'';
const block=(title,body)=>'<div class="block"><h3>'+esc(title)+'</h3><p>'+esc(body)+'</p></div>';
const kv=(t,val)=>'<div class="kv"><span>'+esc(t)+'</span><b>'+esc(val)+'</b></div>';
const archive=j=>j.kind.includes('Архив')||j.sourceState==='Архив';
let d,g,byId,context,filter,alertTimer,state={stars:[],drafts:[],novice:true};
const inline=JSON.parse($('#pack').textContent);
let storage='kd.market.1';
function save(){try{localStorage.setItem(storage,JSON.stringify(state));}catch{notify('Изменения доступны до закрытия страницы.');}}
function read(){
  state={stars:[],drafts:[],novice:true};
  try{const s=JSON.parse(localStorage.getItem(storage));if(s&&Array.isArray(s.stars)&&Array.isArray(s.drafts)){state=s;state.stars=s.stars.filter(id=>byId.has(id));state.drafts=s.drafts.filter(x=>byId.has(x.j)&&byId.has(x.e));}}catch{}
}
const notify=txt=>{const el=$('#toast');el.hidden=false;el.textContent=txt;clearTimeout(alertTimer);alertTimer=setTimeout(()=>el.hidden=true,3200);};
function load(data){
 const graph=MarketMatch.index(data);
 byId=new Map([...data.jobs,...data.experts].map(x=>[x.id,x]));
 d=data;g=graph;storage='kd.market.1.'+d.jobs[0].id+'.'+d.jobs.length;read();
}
const go=hash=>{if(dlg.open)dlg.close();document.body.classList.remove('open'); if(location.hash==='#'+hash)render();else location.hash=hash;};
const open=(t,html)=>{dlg.innerHTML='<div class="bar"><h2 id="dlgTitle">'+esc(t)+'</h2>'+icon('close','Закрыть','close')+'</div>'+html;dlg.setAttribute('aria-labelledby','dlgTitle');if(!dlg.open)dlg.showModal();dlg.scrollTop=0;};
function nav(path){
 const item=(p,k,t,num)=>'<a class="nav '+((path===p||path.startsWith(p+'/'))?'current':'')+'" title="'+t+'" href="#'+p+'">'+ic(k)+'<span class="hide">'+t+'</span>'+(num!=null?'<small>'+num+'</small>':'')+'</a>';
 const exp=context?.jobView??(path!=='experts');
 $('#rail').innerHTML='<div class="bar logo"><a href="#jobs"><img src="logo.svg" alt="К делу"></a>'+icon('fold','Меню','panel')+'</div>'+
 '<button class="row search" data-do="search" title="Поиск">'+ic('find')+'<span class="hide">Поиск по бирже</span><kbd>Ctrl K</kbd></button><nav>'+
 item('jobs','job','Вакансии',d.jobs.length)+item('experts','users','Исполнители',d.experts.length)+item('saved','save','Избранное',state.stars.length)+item('drafts','mail','Мои отклики',state.drafts.length)+
 '<div class="group">Помощник</div>'+item('dods','star','Додс')+'<div class="group">Тестирование</div>'+item('pairs','swap','Пары')+item('data','data','Данные и импорт')+
 '<button class="nav" data-do="help" title="Правила подбора">'+ic('info')+'<span class="hide">Как работает подбор</span></button>'+
 (!inline?'<a class="nav" href="/#/"><span>'+ic('home')+'</span><span class="hide">Главная страница</span></a>':'')+
 '</nav><button class="account" data-do="switch" title="Переключить роль"><span class="row">'+badge(exp?'И':'З')+'<span class="hide"><b>'+(exp?'Исполнитель':'Заказчик')+'</b><small>Сменить роль</small></span>'+ic('swap')+'</span></button>';
}
const top=t=>'<header class="bar header"><div class="row">'+icon('fold','Открыть меню','menu','mobile')+'<h1>'+esc(t)+'</h1></div><div class="row">'+icon('help','Как работает подбор','help','headhelp')+icon('notices','Уведомления','bell')+'</div></header>';
function star(id){const on=state.stars.includes(id);return icon('star:'+id,on?'Из избранного':'В избранное','save',on?'on':'');}
const itemURL=(id,other)=>'#'+(byId.get(id).company?'jobs':'experts')+'/'+id+(other?'/'+other:'');
const risk=j=>j.source==='Демо'?'Демо':archive(j)?'Архив':j.kind.startsWith('Заказ')?'Проект с FL.ru':'Тестовый пилот';
function card(x,p){
 const j=!!x.company,other=p?(j?p.expertId:p.jobId):'',url=itemURL(x.id,other);
 const name=j?x.title:x.name;
 return '<article class="card" data-url="'+url+'"><div class="bar"><h3><a href="'+url+'">'+esc(name)+'</a></h3>'+star(x.id)+'</div>'+
 '<p class="muted clamp">'+esc(j?x.company+(x.id.startsWith('V-')?' — '+x.signal:''):x.specialization+' • '+x.kind)+'</p>'+
 '<div class="meta">'+(p?pill(d.categories[p.matched[0]],'white')+pill('Совпало '+p.matched.length+' из '+(p.matched.length+p.remaining.length),'white'):pill(j?risk(x):x.source,'white')+pill(j?x.source:x.labels[0],'white'))+'</div>'+
 '<a class="inline" href="'+url+'">'+(p?'Почему подходит':j?'Открыть вакансию':'Открыть резюме')+ic('go')+'</a></article>';
}
function reasons(j,e,p){
 const good=p.matched.map(k=>d.categories[k]).concat(p.tools);
 const missing=[...new Set(p.remaining.map(k=>d.categories[k]).concat(p.unknownTools))];
 const ref=e.refs.find(r=>r.tags.includes(j.tags[0])&&r.level===p.level);
 return '<div class="note"><div class="spread"><h3>Почему подходит</h3>'+pill('Совпало '+p.matched.length+' из '+j.tags.length,'sky')+'</div>'+meta(good)+
 '<p class="small muted" style="margin-top:10px">'+esc(ref?.detail===e.example?'В портфолио есть похожий проект. Условия нового пилота нужно согласовать отдельно.':ref?.detail||'В профиле указано нужное направление.')+'</p>'+
 (missing.length?'<p class="small" style="margin-top:8px"><b>Уточнить у исполнителя</b> — '+esc(missing.join(', '))+'.</p>':'')+
 (ref&&ref.url!==e.url?'<div style="margin-top:8px">'+external(ref.url,'Основание подбора')+'</div>':'')+'</div>';
}
function detail(x,other){
 const jobView=!!x.company,id=x.id,rows=(jobView?g.jobs:g.experts).get(id);
 const pair=rows.find(p=>p.jobId===other||p.expertId===other)||rows[0];
 const j=jobView?x:byId.get(pair?.jobId),e=jobView?byId.get(pair?.expertId):x;
 const target=jobView?e:j,back=jobView?'jobs':'experts';
 context={jobView,id,j,e,pair,rows};
 const title=jobView?'Вакансия':'Резюме',name=jobView?j.title:e.name;
 const note=jobView?(j.id.startsWith('V-')?block('Вакансия в источнике',j.signal):'')+'<div class="block"><h3>Что нужно сделать</h3><p>'+esc(j.task)+'</p></div>'+
 block('Данные для пилота',j.inputs)+block('Как принять результат',j.kpi):
 block('Опыт и специализация',e.evidence)+(e.example?block('Пример работы',e.example):'')+
 '<div class="block"><h3>Навыки и инструменты</h3>'+meta([...e.labels,...e.tools])+'</div>'+block('Что уточнить до старта',e.check);
 const sub=jobView?j.company:e.kind;
 const shortlist=[...rows];if(pair&&pair!==rows[0]){shortlist.splice(shortlist.indexOf(pair),1);shortlist.unshift(pair);}
 const explanation=jobView?'<div class="note"><h3>Границы работы</h3><p class="small muted" style="margin-top:6px">'+esc(j.caution)+'</p></div>':(pair?reasons(j,e,pair):'');
 const buttonLabel=jobView?'Откликнуться':'Пригласить в проект';
 const param=jobView?kv('Бюджет',rub(j.budget))+kv('Срок пилота',days(j.days)):kv('Стоимость',rub(e.price))+kv('Доступность','Уточнить');
 const source=jobView?j:e;
 const side='<div><div class="panel"><div class="spread"><h3>'+(jobView?'Условия пилота':'Условия работы')+'</h3></div>'+param+
 (jobView?'':e.rateNote?'<p class="small muted">'+esc(e.rateNote)+' Это ориентир для услуги, точную смету нужно запросить.</p>':'')+
 '<hr>'+(pair?'<p class="small muted">'+(jobView?'Отклик от имени':'Вакансия для приглашения')+'</p>'+
 '<a class="inline" href="'+itemURL(target.id,id)+'">'+esc(jobView?e.name:j.title)+ic('go')+'</a>'+
 '<p class="small muted">'+(jobView?esc(e.specialization):esc(j.company))+'</p>'+button('action',buttonLabel,'btn primary wide')+
 button('choose',jobView?'Выбрать резюме':'Выбрать вакансию','btn white wide')+
 '<p class="small muted">Тестовый режим. Сообщение останется в этом браузере.</p>':'<p>Совпадений пока нет. Проверьте критерии поиска.</p>')+'</div>'+
 '<div class="aside-foot"><div class="spread">'+external(source.url,source.source||'Источник')+button('facts','Все источники','inline')+'</div>'+
 '<p class="muted small">'+(source.source==='Демо'?'Вымышленный пример для проверки интерфейса.':jobView?'Задача и критерии предложены для теста. Заказчик их не подтверждал.':'Профиль составлен по открытым данным. Участие в проекте не подтверждено.')+'</p></div></div>';
 const crumb=other&&pair?'<a class="crumb" href="'+itemURL(target.id)+'">'+ic('back')+(jobView?'К резюме':'К вакансии')+'</a>':'<a class="crumb" href="#'+back+'">'+ic('back')+(jobView?'Все вакансии':'Все исполнители')+'</a>';
 main.innerHTML=(pair?'<div class="quick-action">'+button('action',buttonLabel,'btn primary wide')+'</div>':'')+top(title)+'<div class="spread"><div class="row">'+crumb+pill(id)+'</div><div class="row">'+pill(jobView?risk(x):'Тестовый профиль')+star(id)+'</div></div>'+
 '<div class="cols"><section><div class="intro">'+(jobView?'':badge(e.name))+'<div><div class="name">'+esc(name)+'</div><div class="row">'+ic(jobView?'org':'job')+'<b>'+esc(sub)+'</b>'+(x.area?' • '+esc(x.area):'')+'</div></div></div>'+
 (jobView?meta([...j.labels,...j.tools]):'')+note+explanation+'</section>'+side+'</div>'+
 '<section class="related"><div class="spread"><h2>'+(jobView?'Подходящие исполнители':'Подходящие вакансии')+'</h2>'+(rows.length?button('choose','Все совпадения ('+rows.length+') →','inline'):'')+'</div>'+
 '<div class="grid">'+shortlist.slice(0,3).map(p=>card(byId.get(jobView?p.expertId:p.jobId),p)).join('')+'</div></section>';
 document.title=name+' — К делу';
 const bar=main.querySelector('.quick-action'), panel=main.querySelector('.panel');
 if(bar&&'IntersectionObserver' in window){ const observer=new IntersectionObserver(entries=>{bar.hidden=entries[0].isIntersecting;});observer.observe(panel);context.observer=observer; }
}
function catalog(path){
 const jobs=path==='jobs',saved=path==='saved';
 const rows=saved?state.stars.map(id=>byId.get(id)):jobs?d.jobs:d.experts;
 filter={rows,path,page:0};
 const opt=(v,s)=>'<option value="'+esc(v)+'">'+esc(s)+'</option>';
 main.innerHTML=top(saved?'Избранное':jobs?'Вакансии':'Исполнители')+
 '<div class="spread"><p class="muted">Тестовый каталог. Участие сторон и условия требуют подтверждения.</p>'+button('random',jobs?'Пример вакансии':'Пример резюме','btn primary')+'</div>'+
 '<div class="filter"><label class="row field">'+ic('find')+'<input autocomplete="off" type="search" id="query" placeholder="Поиск по имени, навыку или ID" aria-label="Поиск в каталоге"></label><select id="category" aria-label="Направление"><option value="">Все направления</option>'+Object.entries(d.categories).map(([k,v])=>opt(k,v)).join('')+'</select><select id="origin" aria-label="Площадка"><option value="">Все источники</option>'+[...new Set(rows.map(r=>r.source))].sort().map(v=>opt(v,v)).join('')+'</select></div>'+
 '<div class="spread"><div class="muted small" id="count"></div><label class="row"><input type="checkbox" id="only">'+(jobs||saved?'Скрыть известный архив':'Только частные специалисты')+'</label></div><div id="results"></div>';
 main.querySelectorAll('input,select').forEach(el=>el.oninput=()=>draw(0));
 draw(0);
}
function hay(x){return norm([x.id,x.company,x.title,x.name,x.specialization,x.area,x.source,x.signal,x.evidence,...x.labels,...x.tools,...(x.skills||[])].join(' '));}
function draw(n){
 const {path,rows}=filter,q=norm($('#query').value).trim(),cat=$('#category').value,from=$('#origin').value,only=$('#only').checked;
 const list=rows.filter(x=>(!q||hay(x).includes(q))&&(!cat||(x.company?x.tags[0]===cat:x.tags.includes(cat)))&&(!from||x.source===from)&&(!only||(path==='experts'?x.kind==='Частный специалист':!archive(x))));
 const size=12,limit=Math.ceil(list.length/size),page=filter.page=Math.max(0,Math.min(n,limit-1));
 $('#count').textContent='Найдено '+list.length+' из '+rows.length;
 $('#results').innerHTML=list.length?'<div class="grid">'+list.slice(size*page,size*(page+1)).map(x=>card(x)).join('')+'</div><div class="pager">'+(page?button('page:'+(page-1),'Назад','btn'):'')+'<span class="muted small">'+(page+1)+' из '+limit+'</span>'+(page+1<limit?button('page:'+(page+1),'Далее','btn'):'')+'</div>':'<div class="empty">'+(path==='saved'&&!rows.length?'Нажмите на закладку в любой карточке, чтобы сохранить её здесь.':'Ничего не найдено. Измените запрос или сбросьте фильтры.')+'</div>'+button('clear','Сбросить фильтры');
}
function sourceInfo(){
 const {jobView,j,e}=context,x=jobView?j:e;
 open('Что известно из источников', '<p><b>'+esc(x.company||x.name)+'</b></p>'+external(x.url,x.source)+' '+external(x.url2,'Дополнительная ссылка')+
 (jobView?block('Сведения о публикации',j.signal)+meta([j.kind,j.sourceDate,j.sourceState,...(j.skills||[])])+block('Что предложено для проверки','Описание пилота, выборка и показатели — гипотеза команды. Публикация могла быть закрыта, в том числе если нет пометки об архиве. Зарплата не считается ценой пилота.') :
 e.refs.map(r=>'<div class="record">'+external(r.url,r.source)+'<p class="small">'+esc(r.detail)+'</p>'+meta(r.tags.map(k=>d.categories[k]))+'</div>').join('')+block('Что ещё нужно подтвердить','Публикации и позиции в отраслевых каталогах не подтверждают опыт на бирже. Стоимость и доступность уточняются отдельно.')));
}
function finder(select){
 const pick=select&&context;
 open(pick?(pick.jobView?'Выберите резюме':'Выберите вакансию'):'Поиск по бирже','<label class="row field">'+ic('find')+'<input type="search" id="quick" placeholder="Название, технология или ID" aria-label="Поиск"></label><div id="quicklist"></div>');
 const v=pick?pick.rows.map(p=>({x:byId.get(pick.jobView?p.expertId:p.jobId),p})):d.jobs.concat(d.experts).map(x=>({x}));
 function update(){
  const q=norm($('#quick').value).trim(),a=v.filter(({x})=>!q||hay(x).includes(q));
  $('#quicklist').innerHTML=a.map(({x,p})=>'<a class="record" href="'+(pick?itemURL(pick.id,x.id):itemURL(x.id))+'"><b>'+esc(x.name||x.title)+'</b><small>'+esc(x.company||x.specialization)+' • '+esc(x.id)+'</small>'+(p?'<small>Совпало '+p.matched.length+' из '+(p.matched.length+p.remaining.length)+' • '+esc(p.matched.map(k=>d.categories[k]).join(', '))+(p.remaining.length?' • Уточнить '+esc(p.remaining.map(k=>d.categories[k]).join(', ')):'')+'</small>':'')+'</a>').join('')||'<p>Совпадений нет.</p>';
 }
 $('#quick').oninput=update;update();$('#quick').focus();
}
function act(){
 if(!context?.pair)return;
 const {jobView,j,e,pair}=context;
 const lead=jobView?'Отклик на вакансию':'Приглашение в проект';
 const match=pair.matched.map(k=>d.categories[k]).join(', ');
 const risk=[...new Set(pair.remaining.map(k=>d.categories[k]).concat(pair.unknownTools))];
 const check=risk.length?'Отдельно уточним требования к '+risk.join(', ')+'. ':'';
 const proposal=jobView?'Здравствуйте! Хочу обсудить задачу «'+j.title+'». Предлагаю начать с небольшого теста на обезличенных примерах. '+check+'Как сейчас проверяете результат и какой срок для вас важен? После уточнения смогу оценить стоимость.':'Здравствуйте! Приглашаем обсудить пилот «'+j.title+'». В вашем профиле есть подходящее направление — '+match+'. '+check+'Можете показать похожий пример и оценить сроки пробного этапа?';
 open(lead,'<p><b>'+esc(j.company)+' ↔ '+esc(e.name)+'</b></p>'+reasons(j,e,pair)+'<p><label for="message">Сообщение</label></p><textarea id="message" maxlength="2400" placeholder="Напишите сообщение"></textarea><div class="line">'+button('suggest',jobView&&state.novice?'Помочь с ответом':'Предложить текст','btn','star')+button('submit',jobView?'Сохранить отклик':'Сохранить приглашение','btn primary')+'</div><p class="small muted">Только тест. Ничего не отправляется за пределы браузера.</p><p id="coach" hidden class="small"></p>');
 $('[data-do="suggest"]').onclick=()=>{
  const area=$('#message'); if(!area.value.trim())area.value=proposal;
  const tip=$('#coach');tip.hidden=false;
  tip.textContent=jobView&&state.novice?'Додс предлагает сначала уточнить исходные данные. Не обещайте срок, пока не увидите пример. Если подготовили свой ответ, проверьте, есть ли в нём конкретный первый шаг.':'Додс советует зафиксировать формат данных, критерий приёмки и границы интеграции до оценки работ.';
  area.focus();
 };
 $('[data-do="submit"]').onclick=()=>{
  const area=$('#message');if(!area.value.trim()){area.focus();area.placeholder='Введите текст или используйте подсказку Додса';return;}
  state.drafts=state.drafts.filter(a=>!(a.j===j.id&&a.e===e.id&&a.out===jobView));
  state.drafts.unshift({j:j.id,e:e.id,out:jobView,text:area.value.trim()});save();dlg.close();nav(location.hash.slice(1));notify('Сохранено в разделе «Мои отклики»');
 };
}

function pairPage(page,mode){
 const all=MarketMatch.recommendations(d,g), both=mode!=='all';
 const hits=all.filter(p=>p.both),rows=both?hits:all;
 const last=Math.max(1,Math.ceil(rows.length/12)),n=Math.max(1,Math.min(last,Math.trunc(Number(page))||1));
 const address=k=>'#pairs/'+k+'/'+(both?'both':'all');
 const tab=(v,title,current)=>'<a class="btn'+(current?' primary':'')+'" href="#pairs/1/'+v+'">'+esc(title)+'</a>';
 const turn=(k,t)=>'<a class="btn" href="'+address(k)+'">'+t+'</a>';
 main.innerHTML=top('Подбор в обе стороны')+
  '<p class="muted">В разделе «Оба списка» задача и профиль входят в первые пять рекомендаций друг для друга. Это результат подбора. Участники ещё не согласовали пилот.</p>'+
  '<div class="line block">'+tab('both','Оба списка ('+hits.length+')',both)+tab('all','Все пары ('+all.length+')',!both)+
  (rows.length?button('csv:'+(both?'both':'all'),'Скачать CSV','btn','download'):'')+'</div>'+
  '<div class="grid">'+rows.slice(12*(n-1),12*n).map(p=>
    '<article class="card" data-url="'+itemURL(p.jobId,p.expertId)+'"><div class="meta">'+pill(d.categories[p.j.tags[0]],'white')+pill(risk(p.j),'white')+'</div>'+
    '<h3><a href="'+itemURL(p.jobId,p.expertId)+'">'+esc(p.j.title)+'</a></h3>'+
    '<p class="muted">'+esc(p.j.company)+' → '+esc(p.e.name)+'</p>'+
    '<p class="small">'+esc(p.common)+'</p><div class="line"><a class="inline" href="'+itemURL(p.jobId,p.expertId)+'">Вакансия '+ic('go')+'</a>'+
    '<a class="inline" href="'+itemURL(p.expertId,p.jobId)+'">Резюме '+ic('go')+'</a></div></article>'
    ).join('')+'</div>'+
  (!rows.length?'<div class="empty">В этом наборе таких пар пока нет.</div>':'')+
  (last>1?'<div class="line block">'+(n>1?turn(n-1,'Назад'):'')+'<span>'+n+' из '+last+'</span>'+(n<last?turn(n+1,'Дальше'):'')+'</div>':'');
}
function info(){
 const n=new Set(d.jobs.map(j=>j.entity).filter(Boolean)).size;
 main.innerHTML=top('Данные и импорт')+'<p>Тестовая выборка за '+esc(d.asOf)+'. Карточки не публикуются и не создают аккаунтов.</p><div class="grid">'+
 [['Заказчики',n,'различных названий после очистки'],['Вакансии и проекты',d.jobs.length,'включая архив и анонимные задачи'],['Исполнители',d.experts.length,'частные специалисты и команды']].map(([t,q,s])=>'<div class="panel"><h3>'+t+'</h3><h1 style="margin:15px 0">'+q+'</h1><p class="small muted">'+s+'</p></div>').join('')+'</div>'+
 block('Как читать данные',d===window.marketExample?'Все записи в демо вымышлены. Для работы со своей выборкой загрузите JSON.':'Ссылки на объявления и портфолио доступны в карточках. Подборки основаны на открытых сведениях. Вакансии показывают спрос на навык, условия пилота предложены для теста. Названия компаний могут включать агентства и бренды.')+
 block('Обмен данными','Загрузите JSON версии 1, чтобы пересчитать пары в этой вкладке. Текущий набор можно скачать со списком пяти лучших совпадений в каждую сторону. Один и тот же вариант хранится один раз.')+
 '<div class="line block">'+button('export','Скачать JSON','btn primary','download')+button('import','Загрузить JSON')+button('reset','Очистить мои действия','linkbtn')+'</div>';
}
function render(){
 if(dlg.open)dlg.close();context?.observer?.disconnect();context=null;filter=null;
 if(!d){main.innerHTML='<h1>Биржа проектов</h1>'+block('Тестовый каталог','Откройте JSON с вакансиями и резюме. Файл обрабатывается в этой вкладке.')+'<div class="line block">'+button('import','Загрузить JSON','btn primary')+'<a href="/" class="inline">На главную</a></div>';return;}
 document.body.classList.remove('open');document.title='К делу — биржа проектов';
 let path=location.hash.slice(1)||'jobs/'+d.jobs[0].id;
 const [part,id,other]=path.split('/');
 if((part==='jobs'||part==='experts')&&byId.has(id))detail(byId.get(id),other);
 else if(part==='pairs')pairPage(id,other);
 else if(part==='data')info();
 else if(part==='drafts')main.innerHTML=top('Мои отклики')+'<p class="muted">Отклики и приглашения сохранены в этом браузере. Никто из участников их не получит.</p>'+state.drafts.map((m,i)=>'<div class="note"><div class="spread"><h3>'+esc(byId.get(m.j).company)+' ↔ '+esc(byId.get(m.e).name)+'</h3>'+pill(m.out?'Отклик':'Приглашение')+'</div><p class="block">'+esc(m.text)+'</p><div class="line block"><a class="inline" href="'+itemURL(m.j,m.e)+'">Вакансия →</a><a class="inline" href="'+itemURL(m.e,m.j)+'">Резюме →</a>'+button('del:'+i,'Удалить','linkbtn')+'</div></div>').join('')+(!state.drafts.length?'<div class="empty">Сохраните первый отклик в карточке вакансии.</div><a class="btn primary" href="#jobs">К вакансиям</a>':'');
 else if(part==='dods')main.innerHTML=top('Додс')+'<p>Выберите, какая помощь нужна при отклике.</p><div class="line block">'+button('novice','Ищу первый проект',state.novice?'btn primary':'btn')+button('pro','Есть опыт',!state.novice?'btn primary':'btn')+'</div>'+block(state.novice?'Помочь с ответом':'Проверить условия',state.novice?'В открытой вакансии нажмите «Откликнуться», затем «Помочь с ответом». Додс предложит черновик, объяснит, что уточнить и почему рано обещать сроки.':'Сопоставьте задачу с портфолио. При подготовке отклика Додс выделит неподтверждённые требования и предложит обсудить границы пилота.')+block('Как устроено демо','Текст формируется по шаблону из полей выбранной пары. Данные не отправляются в языковую модель.')+'<div class="line block"><a class="btn primary" href="#jobs/'+d.jobs[0].id+'">Попробовать на вакансии</a></div>';
 else catalog(['jobs','experts','saved'].includes(part)?part:'jobs');
 nav(path);window.scrollTo(0,0);
}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-do],a,article[data-url],#shade');
 if(!el)return;
 if(el.tagName==='A'){if(dlg.open&&el.hash)dlg.close();document.body.classList.remove('open');return;}
 if(el.dataset.url){location.hash=el.dataset.url;return;}
 if(el.id==='shade'){document.body.classList.remove('open');return;}
 const [action,v]=(el.dataset.do||'').split(':');
 switch(action){
 case 'fold':document.body.classList.toggle(innerWidth<=1000?'open':'mini');break;
 case 'close':dlg.close();break;
 case 'star':{
  if(state.stars.includes(v))state.stars=state.stars.filter(x=>x!==v);else state.stars.push(v);
  save();el.outerHTML=star(v);nav(location.hash.slice(1));if(filter?.path==='saved')render();break;
 }
 case 'clear':catalog(filter.path);break;
 case 'page':draw(Number(v));window.scrollTo(0,0);break;
 case 'del':state.drafts.splice(Number(v),1);save();render();break;
 case 'choose':finder(true);break;
 case 'search':finder(false);break;
 case 'facts':sourceInfo();break;
 case 'action':act();break;
 case 'switch':if(context?.pair)go(itemURL(context.jobView?context.e.id:context.j.id,context.id).slice(1));else go(filter?.path==='experts'?'jobs':'experts');break;
 case 'random':{const k=(filter?.path==='experts'?d.experts:d.jobs)[0];go(itemURL(k.id).slice(1));break;}
 case 'novice':case 'pro':state.novice=action==='novice';save();render();break;
 case 'notices':open('Уведомления','<p>Сохранено откликов и приглашений — '+state.drafts.length+'. В избранном — '+state.stars.length+'.</p><a class="btn" href="#drafts">Мои отклики</a>');break;
 case 'help':open('Как работает подбор',block('1. Общее направление','У исполнителя должна быть компетенция по основному процессу. Свои заказы и несовместимые известные сроки или суммы исключаются.')+block('2. Ранжирование','Сначала учитываем покрытие навыков, совпадение инструментов и примеры работ по задаче. Неизвестные цена и срок не дают бонуса. Число совпадений показывает охват навыков, а не вероятность успеха.')+block('3. Проверка пары','Откройте резюме из вакансии или наоборот. По кнопке «Сменить роль» сохранится выбранная пара. Вакансии и резюме моделируют сценарий, ни один участник не зарегистрирован автоматически.')+'<div class="block"><a class="inline" href="#data">Данные и импорт →</a></div>');break;
 case 'import':$('#upload').click();break;
 case 'csv':{
 const list=MarketMatch.recommendations(d,g).filter(x=>v==='all'||x.both);
 const a=document.createElement('a');a.download='K-delu-'+(v==='all'?'pairs':'both')+'.csv';
 a.href=URL.createObjectURL(new Blob([MarketMatch.recommendationsCSV(list)],{type:'text/csv;charset=utf-8'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break;}
 case 'export':{
 const a=document.createElement('a');a.download='K-delu-data.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({...d,pairs:MarketMatch.shortlist(g)})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break;}
 case 'reset':open('Очистить действия?','<p>Избранное и черновики этого тестового набора будут удалены из браузера.</p>'+button('confirmReset','Очистить')+button('close','Отмена','linkbtn'));break;
 case 'confirmReset':state.stars=[];state.drafts=[];save();render();break;
 }
});
$('#upload').onchange=async ev=>{
 const f=ev.target.files[0];if(!f)return;
 try{if(f.size>20e6)throw Error('Размер файла превышает 20 МБ.');const data=JSON.parse(await f.text());load(data);go('jobs');notify('Импортировано '+d.jobs.length+' задач и '+d.experts.length+' профилей.');}
 catch(e){notify(e instanceof SyntaxError?'Не удалось прочитать файл JSON.':e.message);}
 ev.target.value='';
};
window.addEventListener('hashchange',render);
document.addEventListener('keydown',e=>{if(dlg.open)return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&d){e.preventDefault();finder(false);}if(e.key==='Escape')document.body.classList.remove('open');});
if(inline||window.marketExample)load(inline||window.marketExample);
render();
})();

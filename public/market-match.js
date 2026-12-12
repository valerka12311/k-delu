/* One deterministic matcher for the offline viewer, the test fixture and Node. */
(function (root) {
  'use strict';
  function validate(d) {
    if (!d || d.version !== 1 || d.testOnly !== true || !Array.isArray(d.jobs) ||
        !Array.isArray(d.experts) || !d.categories || !d.jobs.length || !d.experts.length)
      throw Error('Нужен тестовый набор «К делу» версии 1 с вакансиями и резюме.');
    const ids = new Set();
    for (const [rows, name] of [[d.jobs, 'company'], [d.experts, 'name']]) for (const x of rows) {
      if (!x || typeof x.id!=='string' || typeof x.kind!=='string' || !Array.isArray(x.labels) || !Array.isArray(x.tools) || !/^[a-z0-9-]{1,48}$/i.test(x.id) || ids.has(x.id) || typeof x[name] !== 'string' || !x[name].trim() ||
          !Array.isArray(x.tags) || !x.tags.length || x.tags.some(t => !Object.hasOwn(d.categories, t)) ||
          !['price','budget','days'].every(k => x[k] == null || (Number.isFinite(x[k]) && x[k]>=0)))
        throw Error('Повтор ID или неверные поля в одной из карточек. Сохранён предыдущий набор.');
      if ((name==='company' && !['title','task','kpi','inputs'].every(k=>typeof x[k]==='string')) ||
          (name==='name' && (!Array.isArray(x.refs) || x.refs.some(r=>!r || !Array.isArray(r.tags)))) ||
          ['tools','labels','skills'].some(k=>x[k]!=null && !Array.isArray(x[k]))) throw Error('Проверьте поля и источники карточки.');
      ids.add(x.id);
    }
    return true;
  }
  function evaluate(job, expert) {
    const required=job.tags[0], skills=new Set(expert.tags);
    if ((job.entity && job.entity===expert.entity) || !skills.has(required) ||
       (job.budget!=null && expert.price!=null && expert.price>job.budget) ||
       (job.days!=null && expert.days!=null && expert.days>job.days)) return null;
    const matched=job.tags.filter(t=>skills.has(t));
    const remaining=job.tags.filter(t=>!skills.has(t));
    const tools=(job.tools||[]).filter(t=>(expert.tools||[]).includes(t));
    const unknownTools=(job.tools||[]).filter(t=>!tools.includes(t));
    const evidence=(expert.refs||[]).filter(r=>r.tags.includes(required));
    const level=evidence.reduce((v,r)=>Math.max(v,r.level||1),0);
    // Category coverage is a requirement. A score is for ordering, never a success rate.
    const rank=40 + Math.round(25*matched.length/job.tags.length) +
      (level>=3?12:level===2?7:0) + Math.min(tools.length,3)*4 +
      (job.budget!=null && expert.price!=null?4:0) + (job.days!=null && expert.days!=null?4:0);
    return {jobId:job.id,expertId:expert.id,rank,matched,remaining,tools,unknownTools,level};
  }
  function tie(s) {
    let n=2166136261;
    for (let i=0;i<s.length;i++) n=Math.imul(n^s.charCodeAt(i),16777619);
    return n>>>0;
  }
  function index(d) {
    validate(d);
    const jobs=new Map(d.jobs.map(j=>[j.id,[]])), experts=new Map(d.experts.map(e=>[e.id,[]]));
    const buckets=new Map();
    for (const e of d.experts) for (const tag of new Set(e.tags)) {
      if (!buckets.has(tag)) buckets.set(tag,[]);
      buckets.get(tag).push(e);
    }
    let count=0;
    for(const j of d.jobs) for(const e of (buckets.get(j.tags[0])||[])){
      const pair=evaluate(j,e);
      if(!pair) continue;
      pair.tie=tie(j.id+'|'+e.id);
      jobs.get(j.id).push(pair); experts.get(e.id).push(pair);
      count++;
    }
    const compare=(a,b)=>b.rank-a.rank||a.tie-b.tie||a.jobId.localeCompare(b.jobId)||a.expertId.localeCompare(b.expertId);
    for(const m of [jobs,experts]) for(const rows of m.values()) rows.sort(compare);
    return {jobs,experts,count};
  }
  // Store only the union of the two shortlists. Both directions refer to the same pair.
  function shortlist(graph,limit=5) {
    const links=new Map();
    for (const [m,key] of [[graph.jobs,'forJob'],[graph.experts,'forExpert']]) {
      for (const rows of m.values()) rows.slice(0,limit).forEach((p,i)=>{
        const id=p.jobId+'/'+p.expertId;
        if(!links.has(id)) links.set(id,{jobId:p.jobId,expertId:p.expertId,rank:p.rank,forJob:null,forExpert:null});
        links.get(id)[key]=i+1;
      });
    }
    return Array.from(links.values());
  }

  function recommendations(dataset, graph) {
    const byId=new Map([...dataset.jobs,...dataset.experts].map(x=>[x.id,x]));
    const out=shortlist(graph).map(p=>{
      const j=byId.get(p.jobId),e=byId.get(p.expertId),a=evaluate(j,e);
      const common=a.matched.map(k=>dataset.categories[k]).concat(a.tools);
      const missing=a.remaining.map(k=>dataset.categories[k]).concat(a.unknownTools);
      if(j.budget==null || e.price==null)missing.push('Цена');
      if(j.days==null || e.days==null)missing.push('Срок');
      return {...p,both:!!(p.forJob&&p.forExpert),j,e,
        common:[...new Set(common)].join(', '),missing:[...new Set(missing)].join(', ')};
    });
    return out.sort((a,b)=>Number(b.both)-Number(a.both)||b.rank-a.rank);
  }

  function recommendationsCSV(rows) {
    // All values are literal. Prevent spreadsheet apps from evaluating imported text.
    const quote=v=>{
      let t=String(v??'').replace(/[\r\n\t]+/g,' ');
      if(/^[\s\u0000-\u001f]*[=+\-@＝＋－＠]/.test(t))t="'"+t;
      return '"'+t.replaceAll('"','""')+'"';
    };
    const head=['ID задачи','ID профиля','В чьём списке','Заказчик','Название','Исполнитель',
      'У заказчика','У исполнителя','Баллы','Совпадения','Уточнить','Тип публикации','Источник задачи','Источник профиля'];
    const values=rows.map(p=>[p.jobId,p.expertId,p.both?'Оба списка':p.forJob?'Для заказчика':'Для исполнителя',
      p.j.company,p.j.title,p.e.name,p.forJob,p.forExpert,p.rank,p.common,p.missing,p.j.kind,p.j.url,p.e.url]);
    return '\uFEFF'+[head,...values].map(line=>line.map(quote).join(';')).join('\r\n');
  }
  const api={validate,evaluate,index,shortlist,recommendations,recommendationsCSV};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.MarketMatch=api;
})(globalThis);
